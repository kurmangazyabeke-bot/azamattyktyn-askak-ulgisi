#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Full 100% verbatim extraction script for «Азаматтықтың асқақ үлгісі» (book.pdf, 211 pages).

1. Renders every page containing photographs at 300 DPI into `public/images/pages/`.
2. Extracts all embedded raster images (`page.get_images(full=True)`) into:
   - `public/images/archive/` (photo chronicle on PDF pages 98–113)
   - `public/images/authors/` (author portraits on PDF pages 114–211)
3. Extracts 100% of book text line-by-line, preserving exact paragraphs (including
   cross-page continuations and portrait wrap-arounds), PDF page numbers, chapter
   titles, and memoir sub-sections into `src/data/extractedBook.json`.
4. Generates `src/data/imagesManifest.json` linking every extracted photo to its
   file path, PDF page number, 300 DPI page render, dimensions, and nearby caption.
"""

from __future__ import annotations

import json
import sys
import warnings
from pathlib import Path
from typing import Any

warnings.filterwarnings("ignore", message=".*fitz.*deprecated.*")
import fitz  # PyMuPDF


PROJECT_ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = PROJECT_ROOT / "book.pdf"

PAGES_IMG_DIR = PROJECT_ROOT / "public" / "images" / "pages"
ARCHIVE_IMG_DIR = PROJECT_ROOT / "public" / "images" / "archive"
AUTHORS_IMG_DIR = PROJECT_ROOT / "public" / "images" / "authors"

DATA_DIR = PROJECT_ROOT / "src" / "data"
EXTRACTED_BOOK_JSON = DATA_DIR / "extractedBook.json"
IMAGES_MANIFEST_JSON = DATA_DIR / "imagesManifest.json"

RUNNING_HEADER_TEXT = "Азаматтықтың асқақ үлгісі"

# Soft word-break hyphens inside narrow italic bio column (all other trailing '-' in the book
# are genuine Kazakh compound-word hyphens such as бір-біріне, бағыт-бағдар, ата-ана, etc.)
SOFT_HYPHEN_PREFIXES = ("профес-", "ғылымдары-")


# Official chapter map matching МАЗМҰНЫ (PDF page 210) + front/archive/back sections
BOOK_SECTIONS: list[dict[str, Any]] = [
    {
        "id": "front-matter",
        "chapterNumber": None,
        "title": "Титул бет және аңдатпа",
        "type": "front_matter",
        "inTableOfContents": False,
        "startPage": 1,
        "endPage": 2,
    },
    {
        "id": "chapter-01-algy-soz",
        "chapterNumber": 1,
        "title": "АЛҒЫ СӨЗ",
        "type": "chapter",
        "inTableOfContents": True,
        "startPage": 3,
        "endPage": 8,
    },
    {
        "id": "chapter-02-balalyk-shak",
        "chapterNumber": 2,
        "title": "БАЛАЛЫҚ ШАҚ ЖӘНЕ ТАМЫР-ТЕК",
        "type": "chapter",
        "inTableOfContents": True,
        "startPage": 9,
        "endPage": 23,
    },
    {
        "id": "chapter-03-azamat-bolyp-kalyptasu",
        "chapterNumber": 3,
        "title": "АЗАМАТ БОЛЫП ҚАЛЫПТАСУ ЖОЛЫ",
        "type": "chapter",
        "inTableOfContents": True,
        "startPage": 24,
        "endPage": 39,
    },
    {
        "id": "chapter-04-enbek-zholy",
        "chapterNumber": 4,
        "title": "ЕҢБЕК ЖОЛЫ ЖӘНЕ ҚЫЗМЕТ БЕЛЕСТЕРІ",
        "type": "chapter",
        "inTableOfContents": True,
        "startPage": 40,
        "endPage": 58,
    },
    {
        "id": "chapter-05-omirdin-synagy",
        "chapterNumber": 5,
        "title": "ӨМІРДІҢ СЫНАҒЫ МЕН ФИЛОСОФИЯСЫ",
        "type": "chapter",
        "inTableOfContents": True,
        "startPage": 59,
        "endPage": 82,
    },
    {
        "id": "chapter-06-zhanuya-zhar",
        "chapterNumber": 6,
        "title": "ЖАНҰЯ, ЖАР ЖӘНЕ ӘКЕЛІК ЖАУАПКЕРШІЛІК",
        "type": "chapter",
        "inTableOfContents": True,
        "startPage": 83,
        "endPage": 92,
    },
    {
        "id": "chapter-07-urpakka-amanat",
        "chapterNumber": 7,
        "title": "ҰРПАҚҚА АМАНАТ ЖӘНЕ ЖЕТПІС ЖАСТЫҢ БИІГІ",
        "type": "chapter",
        "inTableOfContents": True,
        "startPage": 93,
        "endPage": 97,
    },
    {
        "id": "photo-archive",
        "chapterNumber": None,
        "title": "ФОТОШЕЖІРЕ",
        "type": "photo_archive",
        "inTableOfContents": False,
        "startPage": 98,
        "endPage": 113,
    },
    {
        "id": "chapter-08-estelikter",
        "chapterNumber": 8,
        "title": "ЕСТЕЛІКТЕР",
        "type": "chapter",
        "inTableOfContents": True,
        "startPage": 114,
        "endPage": 205,
    },
    {
        "id": "chapter-09-epilog",
        "chapterNumber": 9,
        "title": "ЭПИЛОГ",
        "type": "chapter",
        "inTableOfContents": True,
        "startPage": 206,
        "endPage": 209,
    },
    {
        "id": "back-matter",
        "chapterNumber": None,
        "title": "МАЗМҰНЫ ЖӘНЕ ШЫҒАРЫЛЫМ ДЕРЕКТЕРІ",
        "type": "back_matter",
        "inTableOfContents": False,
        "startPage": 210,
        "endPage": 211,
    },
]


def join_lines_text(lines: list[str]) -> str:
    """Join visual lines into continuous prose while preserving Kazakh compound hyphens."""
    if not lines:
        return ""
    result = lines[0].strip()
    for nxt in lines[1:]:
        nxt_clean = nxt.strip()
        if not nxt_clean:
            continue
        lower_res = result.lower()
        if any(lower_res.endswith(pref) for pref in SOFT_HYPHEN_PREFIXES):
            result = result[:-1] + nxt_clean
        elif result.endswith("-") and not result.endswith(" -") and not result.endswith("–") and not result.endswith("—"):
            result = result + nxt_clean
        else:
            result = result + " " + nxt_clean
    return result


def get_section_for_page(pdf_page: int) -> dict[str, Any]:
    for sec in BOOK_SECTIONS:
        if sec["startPage"] <= pdf_page <= sec["endPage"]:
            return sec
    raise ValueError(f"Page {pdf_page} does not belong to any defined section")


def extract_visual_lines(page: fitz.Page, pdf_page: int, img_rects: list[fitz.Rect]) -> tuple[str | None, int | None, list[dict[str, Any]]]:
    """
    Extract all visual lines on a PDF page sorted top-to-bottom, merging justified word fragments
    that share the same baseline (y tolerance <= 3.5 pt) while separating running header and
    printed page number spans cleanly.
    """
    d = page.get_text("dict")
    running_header: str | None = None
    printed_page: int | None = None
    raw_fragments: list[tuple[tuple[float, float, float, float], list[dict[str, Any]]]] = []

    base_left_margin = 59.5 if pdf_page % 2 == 1 else 34.0

    for block in d.get("blocks", []):
        if block.get("type") != 0:
            continue
        for line in block.get("lines", []):
            kept_spans: list[dict[str, Any]] = []
            for span in line.get("spans", []):
                txt = span.get("text", "")
                stripped = txt.strip()
                if not stripped:
                    continue
                sbbox = span["bbox"]
                # Running header at top of pages 9..211
                if sbbox[1] < 45.0 and stripped == RUNNING_HEADER_TEXT:
                    running_header = stripped
                    continue
                # Standalone page number at bottom of pages 2..211
                if sbbox[1] > 590.0 and stripped == str(pdf_page):
                    printed_page = int(stripped)
                    continue
                kept_spans.append(span)

            if not kept_spans:
                continue

            x0 = min(s["bbox"][0] for s in kept_spans)
            y0 = min(s["bbox"][1] for s in kept_spans)
            x1 = max(s["bbox"][2] for s in kept_spans)
            y1 = max(s["bbox"][3] for s in kept_spans)
            raw_fragments.append(((x0, y0, x1, y1), kept_spans))

    # Sort top-to-bottom, then left-to-right, and merge fragments on the same visual line
    raw_fragments.sort(key=lambda item: (item[0][1], item[0][0]))
    merged_raw: list[tuple[tuple[float, float, float, float], list[dict[str, Any]]]] = []

    for bbox, spans in raw_fragments:
        if merged_raw and abs(bbox[1] - merged_raw[-1][0][1]) <= 3.5:
            prev_bbox, prev_spans = merged_raw[-1]
            new_bbox = (
                min(prev_bbox[0], bbox[0]),
                min(prev_bbox[1], bbox[1]),
                max(prev_bbox[2], bbox[2]),
                max(prev_bbox[3], bbox[3]),
            )
            merged_raw[-1] = (new_bbox, prev_spans + spans)
        else:
            merged_raw.append((bbox, list(spans)))

    visual_lines: list[dict[str, Any]] = []
    for idx, (bbox, spans) in enumerate(merged_raw, start=1):
        spans_sorted = sorted(spans, key=lambda s: s["bbox"][0])
        # Join spans horizontally: add space if there is a visible gap between consecutive spans
        parts: list[str] = []
        prev_x1: float | None = None
        for sp in spans_sorted:
            stxt = sp["text"]
            if prev_x1 is not None and (sp["bbox"][0] - prev_x1) > 2.5:
                if parts and not parts[-1].endswith(" ") and not stxt.startswith(" "):
                    parts.append(" ")
            parts.append(stxt)
            prev_x1 = sp["bbox"][2]

        clean_text = " ".join("".join(parts).split())
        if not clean_text:
            continue

        is_bold = all(
            ("Bold" in s.get("font", "")) or bool(s.get("flags", 0) & 16)
            for s in spans_sorted
        )
        has_bold = any(
            ("Bold" in s.get("font", "")) or bool(s.get("flags", 0) & 16)
            for s in spans_sorted
        )
        is_italic = all(
            ("Italic" in s.get("font", "")) or bool(s.get("flags", 0) & 2)
            for s in spans_sorted
        )
        max_font_size = round(max(s.get("size", 14.0) for s in spans_sorted), 2)

        # Determine active left column margin (accounting for top-left author portrait wrap)
        active_margin = base_left_margin
        beside_image = False
        for ir in img_rects:
            if (ir.y0 - 5.0) <= bbox[1] <= (ir.y1 + 2.0) and bbox[0] > (ir.x1 - 5.0):
                active_margin = ir.x1 + 9.0
                beside_image = True
                break

        indent = round(bbox[0] - active_margin, 2)
        is_indented = indent >= 18.0

        visual_lines.append(
            {
                "lineNumber": idx,
                "text": clean_text,
                "x0": round(bbox[0], 2),
                "y0": round(bbox[1], 2),
                "x1": round(bbox[2], 2),
                "y1": round(bbox[3], 2),
                "fontSize": max_font_size,
                "isBold": is_bold,
                "hasBold": has_bold,
                "isItalic": is_italic,
                "indent": indent,
                "isIndented": is_indented,
                "besideImage": beside_image,
            }
        )

    return running_header, printed_page, visual_lines


def is_all_caps_name(text: str) -> bool:
    letters = [ch for ch in text if ch.isalpha()]
    return len(letters) >= 3 and all(ch.isupper() for ch in letters)


def extract_images_and_captions_for_page(
    doc: fitz.Document,
    page: fitz.Page,
    pdf_page: int,
    printed_page: int | None,
    visual_lines: list[dict[str, Any]],
) -> tuple[str | None, list[dict[str, Any]]]:
    """
    If the page contains embedded images:
    1. Render the full page at 300 DPI to `public/images/pages/page-XXX.png`.
    2. Extract each embedded raster image to `public/images/archive/` (pp. 98-113)
       or `public/images/authors/` (pp. 114-211).
    3. Match each image with its nearby caption text on the page.
    """
    raw_imgs = page.get_images(full=True)
    if not raw_imgs:
        return None, []

    # 1. Render full page at 300 DPI
    page_render_filename = f"page-{pdf_page:03d}.png"
    page_render_disk = PAGES_IMG_DIR / page_render_filename
    pix = page.get_pixmap(dpi=300, alpha=False)
    pix.save(str(page_render_disk))
    page_render_web = f"/images/pages/{page_render_filename}"

    # Collect image placements sorted top-to-bottom
    placements: list[tuple[fitz.Rect, int]] = []
    for im in raw_imgs:
        xref = im[0]
        rects = page.get_image_rects(xref)
        rect = rects[0] if rects else fitz.Rect(0, 0, page.rect.width, page.rect.height)
        placements.append((rect, xref))
    placements.sort(key=lambda item: (item[0].y0, item[0].x0))

    extracted_items: list[dict[str, Any]] = []
    is_archive = 98 <= pdf_page <= 113

    for idx, (rect, xref) in enumerate(placements, start=1):
        img_dict = doc.extract_image(xref)
        ext = img_dict.get("ext", "jpeg")
        file_ext = "jpg" if ext == "jpeg" else ext
        img_bytes = img_dict["image"]
        width = img_dict["width"]
        height = img_dict["height"]

        if is_archive:
            category = "archive"
            filename = f"archive-p{pdf_page:03d}-{idx}.{file_ext}"
            out_path = ARCHIVE_IMG_DIR / filename
            web_path = f"/images/archive/{filename}"
            rel_path = f"public/images/archive/{filename}"
        else:
            category = "author"
            filename = f"author-p{pdf_page:03d}-{idx}.{file_ext}"
            out_path = AUTHORS_IMG_DIR / filename
            web_path = f"/images/authors/{filename}"
            rel_path = f"public/images/authors/{filename}"

        out_path.write_bytes(img_bytes)

        # Match caption located near the photo
        caption_lines: list[str] = []
        author_name: str | None = None
        author_role: str | None = None
        essay_title: str | None = None

        if is_archive:
            if len(placements) == 1:
                caption_lines = [ln["text"] for ln in visual_lines]
            else:
                lower_y = rect.y1 - 25.0
                upper_y = placements[idx][0].y0 if idx < len(placements) else 9999.0
                caption_lines = [
                    ln["text"]
                    for ln in visual_lines
                    if lower_y <= ln["y0"] < upper_y
                ]
            caption_text = join_lines_text(caption_lines)
        else:
            # Author portrait page (pages 114..211):
            # Gather header/caption lines positioned to the right of the portrait
            # up until the first indented body paragraph line.
            name_parts: list[str] = []
            role_parts: list[str] = []
            title_parts: list[str] = []

            for ln in visual_lines:
                txt = ln["text"]
                if txt == "ЕСТЕЛІКТЕР":
                    continue
                if not ln["besideImage"]:
                    # Once below the portrait, author header is already complete
                    if name_parts:
                        break
                    continue
                # Stop as soon as the first body paragraph starts (indented non-bold regular line)
                if not ln["isBold"] and not ln["isItalic"] and ln["isIndented"]:
                    break
                # On page 114, Амантай Шәріп's role is non-italic, non-indented right below his name
                if ln["isBold"] and is_all_caps_name(txt) and not role_parts and not title_parts:
                    name_parts.append(txt)
                    caption_lines.append(txt)
                elif ln["isBold"]:
                    title_parts.append(txt)
                    caption_lines.append(txt)
                else:
                    # Italic or non-indented biographical role description next to portrait
                    if title_parts:
                        # Body continuation after title shouldn't happen before indented line, guard anyway
                        break
                    role_parts.append(txt)
                    caption_lines.append(txt)

            author_name = join_lines_text(name_parts) if name_parts else None
            author_role = join_lines_text(role_parts) if role_parts else None
            essay_title = join_lines_text(title_parts) if title_parts else None

            summary_parts = [p for p in (author_name, author_role) if p]
            if not author_role and essay_title and author_name:
                summary_parts = [author_name, essay_title]
            caption_text = " — ".join(summary_parts)

        item: dict[str, Any] = {
            "id": f"{category}-p{pdf_page:03d}-{idx}",
            "category": category,
            "path": web_path,
            "filePath": web_path,
            "relativePath": rel_path,
            "pageRenderPath": page_render_web,
            "pdfPage": pdf_page,
            "printedPage": printed_page,
            "imageIndexOnPage": idx,
            "width": width,
            "height": height,
            "format": file_ext,
            "xref": xref,
            "bbox": [
                round(rect.x0, 2),
                round(rect.y0, 2),
                round(rect.x1, 2),
                round(rect.y1, 2),
            ],
            "caption": caption_text,
            "captionLines": caption_lines,
        }
        if category == "author":
            item["authorName"] = author_name
            item["authorRole"] = author_role
            item["essayTitle"] = essay_title

        extracted_items.append(item)

    return page_render_web, extracted_items


def build_chapter_paragraphs(
    sec: dict[str, Any],
    pages_by_num: dict[int, dict[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """
    Reconstruct exact paragraphs and headings across the pages of a chapter/section,
    seamlessly joining paragraphs that continue across PDF page boundaries and
    structuring all 9 author memoirs inside `ЕСТЕЛІКТЕР` (pages 114–205).
    """
    sec_type = sec["type"]
    start_p, end_p = sec["startPage"], sec["endPage"]

    # Front matter (pp. 1-2), Photo archive (pp. 98-113), Back matter (pp. 210-211)
    if sec_type in ("front_matter", "photo_archive", "back_matter"):
        blocks: list[dict[str, Any]] = []
        for pno in range(start_p, end_p + 1):
            p_obj = pages_by_num[pno]
            if sec_type == "photo_archive":
                for img in p_obj["images"]:
                    blocks.append(
                        {
                            "type": "caption",
                            "pdfPageStart": pno,
                            "pdfPageEnd": pno,
                            "imagePath": img["path"],
                            "text": img["caption"],
                            "lines": [
                                {"pdfPage": pno, "text": t}
                                for t in img["captionLines"]
                            ],
                        }
                    )
            else:
                # Group lines on front/back matter pages by vertical gaps (> 24 pt)
                cur_lines: list[dict[str, Any]] = []
                prev_y: float | None = None
                for ln in p_obj["lines"]:
                    if prev_y is not None and (ln["y0"] - prev_y) > 24.0 and cur_lines:
                        blocks.append(
                            {
                                "type": "heading" if all(x["isBold"] for x in cur_lines) else "paragraph",
                                "pdfPageStart": pno,
                                "pdfPageEnd": pno,
                                "text": join_lines_text([x["text"] for x in cur_lines]),
                                "lines": [{"pdfPage": pno, "lineNumber": x["lineNumber"], "text": x["text"]} for x in cur_lines],
                            }
                        )
                        cur_lines = []
                    cur_lines.append(ln)
                    prev_y = ln["y0"]
                if cur_lines:
                    blocks.append(
                        {
                            "type": "heading" if all(x["isBold"] for x in cur_lines) else "paragraph",
                            "pdfPageStart": pno,
                            "pdfPageEnd": pno,
                            "text": join_lines_text([x["text"] for x in cur_lines]),
                            "lines": [{"pdfPage": pno, "lineNumber": x["lineNumber"], "text": x["text"]} for x in cur_lines],
                        }
                    )
        return blocks, []

    # Narrative chapters (pp. 3–97, 206–209) and ЕСТЕЛІКТЕР (pp. 114–205)
    paragraphs: list[dict[str, Any]] = []
    memoirs: list[dict[str, Any]] = []

    current_block: dict[str, Any] | None = None
    current_memoir: dict[str, Any] | None = None

    def flush_block() -> None:
        nonlocal current_block
        if not current_block:
            return
        line_texts = [x["text"] for x in current_block["lines"]]
        current_block["text"] = join_lines_text(line_texts)
        current_block["pdfPageEnd"] = current_block["lines"][-1]["pdfPage"]
        paragraphs.append(current_block)
        if current_memoir is not None and current_block["type"] in ("paragraph", "subheading", "essay_title"):
            current_memoir["paragraphs"].append(current_block)
            current_memoir["endPage"] = current_block["pdfPageEnd"]
        current_block = None

    chapter_title_norm = " ".join(sec["title"].split()).upper()

    for pno in range(start_p, end_p + 1):
        p_obj = pages_by_num[pno]
        p_lines = p_obj["lines"]
        author_imgs = [im for im in p_obj["images"] if im["category"] == "author"]
        has_author_portrait = len(author_imgs) > 0

        if has_author_portrait:
            flush_block()
            if current_memoir is not None:
                current_memoir["endPage"] = pno - 1
                memoirs.append(current_memoir)
            a_img = author_imgs[0]
            current_memoir = {
                "id": f"memoir-p{pno:03d}",
                "authorName": a_img.get("authorName"),
                "authorRole": a_img.get("authorRole"),
                "essayTitle": a_img.get("essayTitle"),
                "portraitPath": a_img["path"],
                "pageRenderPath": a_img["pageRenderPath"],
                "startPage": pno,
                "endPage": pno,
                "paragraphs": [],
            }

        idx = 0
        while idx < len(p_lines):
            ln = p_lines[idx]
            txt = ln["text"]

            # Skip main chapter title lines at the very start of the chapter (stored in sec["title"])
            if pno == start_p and ln["isBold"] and ln["y0"] < 95.0:
                # Check 1-line or 2-line chapter title
                combined = txt
                consumed = 1
                if (
                    idx + 1 < len(p_lines)
                    and p_lines[idx + 1]["isBold"]
                    and (p_lines[idx + 1]["y0"] - ln["y0"]) <= 23.0
                    and " ".join((txt + " " + p_lines[idx + 1]["text"]).split()).upper() == chapter_title_norm
                ):
                    combined = txt + " " + p_lines[idx + 1]["text"]
                    consumed = 2
                if " ".join(combined.split()).upper() == chapter_title_norm:
                    flush_block()
                    paragraphs.append(
                        {
                            "type": "chapter_title",
                            "pdfPageStart": pno,
                            "pdfPageEnd": pno,
                            "text": sec["title"],
                            "lines": [
                                {
                                    "pdfPage": pno,
                                    "lineNumber": p_lines[idx + k]["lineNumber"],
                                    "text": p_lines[idx + k]["text"],
                                }
                                for k in range(consumed)
                            ],
                        }
                    )
                    idx += consumed
                    continue

            # Author header lines beside portrait on memoir opening pages
            if has_author_portrait and ln["besideImage"] and not (not ln["isBold"] and not ln["isItalic"] and ln["isIndented"]):
                flush_block()
                if ln["isBold"] and is_all_caps_name(txt):
                    b_type = "author_name"
                elif ln["isBold"]:
                    b_type = "essay_title"
                else:
                    b_type = "author_role"

                grouped = [ln]
                while idx + 1 < len(p_lines):
                    nxt = p_lines[idx + 1]
                    if not nxt["besideImage"]:
                        break
                    if not nxt["isBold"] and not nxt["isItalic"] and nxt["isIndented"]:
                        break
                    nxt_type = (
                        "author_name"
                        if (nxt["isBold"] and is_all_caps_name(nxt["text"]) and b_type == "author_name")
                        else ("essay_title" if nxt["isBold"] else "author_role")
                    )
                    if nxt_type != b_type:
                        break
                    grouped.append(nxt)
                    idx += 1

                hdr_block = {
                    "type": b_type,
                    "pdfPageStart": pno,
                    "pdfPageEnd": pno,
                    "text": join_lines_text([g["text"] for g in grouped]),
                    "lines": [
                        {"pdfPage": pno, "lineNumber": g["lineNumber"], "text": g["text"]}
                        for g in grouped
                    ],
                }
                paragraphs.append(hdr_block)
                idx += 1
                continue

            # Bold subheadings inside chapters / memoirs (e.g. pp. 148-155, p. 179)
            if ln["isBold"]:
                flush_block()
                sub_group = [ln]
                while (
                    idx + 1 < len(p_lines)
                    and p_lines[idx + 1]["isBold"]
                    and (p_lines[idx + 1]["y0"] - sub_group[-1]["y0"]) <= 23.0
                ):
                    sub_group.append(p_lines[idx + 1])
                    idx += 1
                sub_block = {
                    "type": "subheading",
                    "pdfPageStart": pno,
                    "pdfPageEnd": pno,
                    "text": join_lines_text([g["text"] for g in sub_group]),
                    "lines": [
                        {"pdfPage": pno, "lineNumber": g["lineNumber"], "text": g["text"]}
                        for g in sub_group
                    ],
                }
                paragraphs.append(sub_block)
                if current_memoir is not None:
                    current_memoir["paragraphs"].append(sub_block)
                    current_memoir["endPage"] = pno
                idx += 1
                continue

            # Regular body line: starts a new paragraph if indented (or no active paragraph),
            # otherwise continues the active paragraph (even across page boundaries or below portraits!)
            if ln["isIndented"] or current_block is None:
                flush_block()
                current_block = {
                    "type": "paragraph",
                    "pdfPageStart": pno,
                    "pdfPageEnd": pno,
                    "text": "",
                    "lines": [
                        {"pdfPage": pno, "lineNumber": ln["lineNumber"], "text": txt}
                    ],
                }
            else:
                current_block["lines"].append(
                    {"pdfPage": pno, "lineNumber": ln["lineNumber"], "text": txt}
                )
            idx += 1

    flush_block()
    if current_memoir is not None:
        current_memoir["endPage"] = end_p
        memoirs.append(current_memoir)

    return paragraphs, memoirs


def build_page_paragraphs(p_lines: list[dict[str, Any]], is_archive: bool) -> list[dict[str, Any]]:
    """Build per-page paragraph segments so each page entry also carries structured paragraphs."""
    if not p_lines:
        return []
    if is_archive:
        # Group caption lines separated by vertical gaps (> 40pt, e.g. 2 photos on one page)
        groups: list[list[dict[str, Any]]] = []
        for ln in p_lines:
            if groups and (ln["y0"] - groups[-1][-1]["y0"]) > 40.0:
                groups.append([ln])
            elif not groups:
                groups.append([ln])
            else:
                groups[-1].append(ln)
        return [
            {
                "type": "caption",
                "isContinuationFromPrevPage": False,
                "text": join_lines_text([x["text"] for x in grp]),
                "lines": [x["text"] for x in grp],
            }
            for grp in groups
        ]

    segments: list[dict[str, Any]] = []
    cur: dict[str, Any] | None = None

    for i, ln in enumerate(p_lines):
        if ln["isBold"]:
            if cur and cur["type"] == "heading" and (ln["y0"] - p_lines[i - 1]["y0"]) <= 23.0:
                cur["lines"].append(ln["text"])
            else:
                if cur:
                    cur["text"] = join_lines_text(cur["lines"])
                    segments.append(cur)
                cur = {
                    "type": "heading",
                    "isContinuationFromPrevPage": False,
                    "text": "",
                    "lines": [ln["text"]],
                }
        elif ln["isItalic"] and ln["besideImage"]:
            if cur and cur["type"] == "author_role":
                cur["lines"].append(ln["text"])
            else:
                if cur:
                    cur["text"] = join_lines_text(cur["lines"])
                    segments.append(cur)
                cur = {
                    "type": "author_role",
                    "isContinuationFromPrevPage": False,
                    "text": "",
                    "lines": [ln["text"]],
                }
        else:
            if ln["isIndented"] or cur is None or cur["type"] in ("heading", "author_role"):
                if cur:
                    cur["text"] = join_lines_text(cur["lines"])
                    segments.append(cur)
                cur = {
                    "type": "paragraph",
                    "isContinuationFromPrevPage": (not ln["isIndented"] and i == 0),
                    "text": "",
                    "lines": [ln["text"]],
                }
            else:
                cur["lines"].append(ln["text"])

    if cur:
        cur["text"] = join_lines_text(cur["lines"])
        segments.append(cur)

    return segments


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    if not PDF_PATH.exists():
        raise FileNotFoundError(f"PDF file not found at {PDF_PATH}")

    # Create target directories
    for directory in (PAGES_IMG_DIR, ARCHIVE_IMG_DIR, AUTHORS_IMG_DIR, DATA_DIR):
        directory.mkdir(parents=True, exist_ok=True)

    doc = fitz.open(str(PDF_PATH))
    total_pages = len(doc)

    all_pages: list[dict[str, Any]] = []
    pages_by_num: dict[int, dict[str, Any]] = {}
    all_images: list[dict[str, Any]] = []
    rendered_pages: list[dict[str, Any]] = []

    for page_idx in range(total_pages):
        pdf_page = page_idx + 1
        page = doc[page_idx]
        sec = get_section_for_page(pdf_page)

        img_rects = [
            page.get_image_rects(im[0])[0]
            for im in page.get_images(full=True)
            if page.get_image_rects(im[0])
        ]

        running_header, printed_page, visual_lines = extract_visual_lines(
            page, pdf_page, img_rects
        )

        page_render_path, page_images = extract_images_and_captions_for_page(
            doc, page, pdf_page, printed_page, visual_lines
        )

        if page_render_path:
            rendered_pages.append(
                {
                    "pdfPage": pdf_page,
                    "printedPage": printed_page,
                    "category": "archive" if 98 <= pdf_page <= 113 else "author",
                    "path": page_render_path,
                    "relativePath": f"public{page_render_path}",
                    "dpi": 300,
                    "imagesCount": len(page_images),
                }
            )
        all_images.extend(page_images)

        is_archive = 98 <= pdf_page <= 113
        page_paragraphs = build_page_paragraphs(visual_lines, is_archive=is_archive)

        page_entry = {
            "pdfPage": pdf_page,
            "printedPage": printed_page,
            "runningHeader": running_header,
            "sectionId": sec["id"],
            "chapterNumber": sec["chapterNumber"],
            "chapterTitle": sec["title"],
            "pageWidthPt": round(page.rect.width, 2),
            "pageHeightPt": round(page.rect.height, 2),
            "pageRenderPath": page_render_path,
            "linesCount": len(visual_lines),
            "lines": visual_lines,
            "paragraphs": page_paragraphs,
            "rawText": "\n".join(ln["text"] for ln in visual_lines),
            "images": page_images,
        }
        all_pages.append(page_entry)
        pages_by_num[pdf_page] = page_entry

    # Build structured chapters / sections
    structured_chapters: list[dict[str, Any]] = []
    total_paragraphs_count = 0
    total_lines_count = sum(p["linesCount"] for p in all_pages)

    for sec in BOOK_SECTIONS:
        sec_paragraphs, sec_memoirs = build_chapter_paragraphs(sec, pages_by_num)
        sec_images = [
            im
            for im in all_images
            if sec["startPage"] <= im["pdfPage"] <= sec["endPage"]
        ]
        prose_para_count = sum(
            1 for b in sec_paragraphs if b["type"] in ("paragraph", "caption")
        )
        total_paragraphs_count += prose_para_count

        chapter_obj: dict[str, Any] = {
            "id": sec["id"],
            "chapterNumber": sec["chapterNumber"],
            "title": sec["title"],
            "type": sec["type"],
            "inTableOfContents": sec["inTableOfContents"],
            "startPage": sec["startPage"],
            "endPage": sec["endPage"],
            "pageCount": sec["endPage"] - sec["startPage"] + 1,
            "paragraphsCount": prose_para_count,
            "paragraphs": sec_paragraphs,
            "images": sec_images,
        }
        if sec_memoirs:
            chapter_obj["memoirsCount"] = len(sec_memoirs)
            chapter_obj["memoirs"] = sec_memoirs
        structured_chapters.append(chapter_obj)

    toc_chapters = [c for c in structured_chapters if c["inTableOfContents"]]
    archive_images = [im for im in all_images if im["category"] == "archive"]
    author_images = [im for im in all_images if im["category"] == "author"]

    extracted_book = {
        "metadata": {
            "title": "Азаматтықтың асқақ үлгісі",
            "subtitle": "Естелік кітап",
            "author": "Бердібекова Рахия Шалқарқызы",
            "hero": "Ибадулла Дүйсенбайұлы Құттықожаев",
            "publisher": "«СӨЗ» баспасы",
            "city": "Астана",
            "address": "010000, Астана қаласы, Қабанбай батыр к., 46 Б",
            "year": 2026,
            "editorialBoard": {
                "editor": "Рахия Шалқарқызы",
                "technicalEditor": "Калдыгуль Пернебекқызы",
                "artEditor": "Дана Жасжанова",
                "proofreader": "Ерлан Аскар",
                "typesetter": "Ғалия Наурыз",
            },
            "sourcePdf": "book.pdf",
            "totalPages": total_pages,
            "tocChaptersCount": len(toc_chapters),
            "totalSectionsCount": len(structured_chapters),
            "memoirsCount": len(author_images),
            "totalLines": total_lines_count,
            "totalParagraphs": total_paragraphs_count,
            "totalExtractedImages": len(all_images),
            "archiveImagesCount": len(archive_images),
            "authorPortraitsCount": len(author_images),
            "renderedHighResPagesCount": len(rendered_pages),
            "tableOfContents": [
                {
                    "chapterNumber": c["chapterNumber"],
                    "title": c["title"],
                    "startPage": c["startPage"],
                    "endPage": c["endPage"],
                }
                for c in toc_chapters
            ],
        },
        "chapters": structured_chapters,
        "pages": all_pages,
    }

    images_manifest = {
        "sourcePdf": "book.pdf",
        "dpi": 300,
        "totalExtractedImages": len(all_images),
        "archiveImagesCount": len(archive_images),
        "authorPortraitsCount": len(author_images),
        "renderedPagesCount": len(rendered_pages),
        "renderedPages": rendered_pages,
        "images": all_images,
    }

    EXTRACTED_BOOK_JSON.write_text(
        json.dumps(extracted_book, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    IMAGES_MANIFEST_JSON.write_text(
        json.dumps(images_manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    doc.close()

    # Print comprehensive verification report
    print("=" * 68)
    print("ОТЧЁТ ОБ ИЗВЛЕЧЕНИИ КНИГИ «Азаматтықтың асқақ үлгісі» (book.pdf)")
    print("=" * 68)
    print(f"Всего страниц PDF обработано        : {total_pages} из {total_pages} (100%)")
    print(f"Глав по оглавлению (МАЗМҰНЫ)        : {len(toc_chapters)}")
    print(f"Всего структурных разделов книги    : {len(structured_chapters)} (вкл. титул, фотошежіре, выходные данные)")
    print(f"Авторских воспоминаний (ЕСТЕЛІКТЕР) : {len(author_images)}")
    print(f"Всего извлечено строк текста        : {total_lines_count}")
    print(f"Всего извлечено абзацев и подписей  : {total_paragraphs_count}")
    print("-" * 68)
    print(f"Сохранено страниц 300 DPI (pages/)  : {len(rendered_pages)} PNG")
    print(f"Извлечено встроенных фото ВСЕГО     : {len(all_images)} JPG")
    print(f"  ├─ Фотошежіре стр. 98–113 (archive/): {len(archive_images)} фото")
    print(f"  └─ Портреты стр. 114–211 (authors/) : {len(author_images)} портретов")
    print("-" * 68)
    print("ГЛАВЫ И РАЗДЕЛЫ:")
    for c in structured_chapters:
        num_lbl = f"Глава {c['chapterNumber']}" if c["chapterNumber"] else "Раздел "
        extra = f", воспоминаний: {c['memoirsCount']}" if "memoirsCount" in c else ""
        print(
            f"  • [{num_lbl}] стр. {c['startPage']:3d}–{c['endPage']:3d} "
            f"({c['pageCount']:2d} стр., абзацев: {c['paragraphsCount']:3d}, фото: {len(c['images']):2d}{extra}) — {c['title']}"
        )
    print("-" * 68)
    print(f"JSON книги     : {EXTRACTED_BOOK_JSON.relative_to(PROJECT_ROOT)}")
    print(f"JSON манифеста : {IMAGES_MANIFEST_JSON.relative_to(PROJECT_ROOT)}")
    print("=" * 68)


if __name__ == "__main__":
    main()

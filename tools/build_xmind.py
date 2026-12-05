"""
Builds the 6-Sheet Xmind Workbook (.xmind) from llms/atlas/vcu-atlas.json
and llms/atlas/web-and-qx79.json, saving copies to the Ville UI repo and
Obsidian Second Brain vault.
"""

import json
import os
import uuid
import zipfile

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ATLAS_JSON = os.path.join(PROJECT_ROOT, "llms", "atlas", "vcu-atlas.json")
WEB_QX_JSON = os.path.join(PROJECT_ROOT, "llms", "atlas", "web-and-qx79.json")

OUTPUT_PATHS = [
    os.path.join(PROJECT_ROOT, "VCU_and_Ville_UI_Master_MindMap.xmind"),
    "/Users/sqville/Documents/SQville/Ville Software/VCU_and_Ville_UI_Master_MindMap.xmind",
    "/Users/sqville/Documents/SQville/Ville Software/Ville Software/Ville UI/00_Canvases & Hubs/VCU_and_Ville_UI_Master_MindMap.xmind",
]


def uid() -> str:
    return uuid.uuid4().hex[:26]


def progress_marker(pct: int) -> str:
    if pct >= 98:
        return "task-done"
    if pct >= 85:
        return "task-7oct"
    if pct >= 70:
        return "task-6oct"
    if pct >= 55:
        return "task-half"
    if pct >= 35:
        return "task-3oct"
    return "task-start"


def make_topic(
    title: str,
    note_text: str = "",
    labels: list | None = None,
    markers: list | None = None,
    children: list | None = None,
    structure_class: str | None = None,
) -> dict:
    node = {
        "id": uid(),
        "class": "topic",
        "title": title,
    }
    if structure_class:
        node["structureClass"] = structure_class
    if labels:
        node["labels"] = [str(x) for x in labels if x]
    if markers:
        node["markers"] = [{"markerId": m} for m in markers if m]
    if note_text:
        node["notes"] = {"plain": {"content": note_text.strip()}}
    if children:
        node["children"] = {"attached": children}
    return node


def build_sheet_1_master(atlas: dict, web_qx: dict) -> dict:
    meta = atlas["meta"]
    wins_children = [
        make_topic(w, markers=["symbol-right"]) for w in atlas.get("winsSnapshot", [])
    ]
    wins_branch = make_topic(
        "0. Verified Wins Banked (Momentum Anchor)",
        note_text="Per CEO-Operating-Manual.md (E9w8): Anchor in verified wins before picking the next micro-slice.",
        labels=["Momentum", "Done List"],
        markers=["flag-green"],
        children=wins_children,
    )

    pillar_branches = [wins_branch]
    for p in atlas["pillars"]:
        pct = p["completionPct"]
        sub_nodes = []
        for item in p["items"]:
            ipct = item["completionPct"]
            item_markers = [progress_marker(ipct)]
            if "ATTN-" in item["status"]:
                item_markers.insert(0, "flag-red")
            note = (
                f"WHERE IT LIVES:\n  {item['path']}\n\n"
                f"STATUS & COMPLETION:\n  {item['status']} ({ipct}% Done)\n\n"
                f"QUALITY:\n  {item['quality']}\n\n"
                f"RELATES TO:\n  {item['relatesTo']}\n\n"
                f"SERVES BIG PICTURE?\n  {item['bigPicture']}\n\n"
                f"REMAINING DELTA TO DONE:\n  {item['delta']}"
            )
            sub_nodes.append(
                make_topic(
                    f"{item['name']} [{ipct}%]",
                    note_text=note,
                    labels=[item["status"], item["quality"].split("(")[0].strip()],
                    markers=item_markers,
                )
            )

        if p["id"] == "PILLAR-02":
            ws = web_qx["webStandardsMatrix"]
            qx = web_qx["qx79CoverageMatrix"]
            sub_nodes.append(
                make_topic(
                    f"Web Standards & Baseline 2025/2026 Matrix [{ws['overallBaseline2025Pct']}% -> See Sheet 5]",
                    note_text=ws["summary"],
                    labels=["Baseline 2025: 86%", "5 Live 2026 Exceptions"],
                    markers=["flag-blue", progress_marker(ws["overallBaseline2025Pct"])],
                )
            )
            sub_nodes.append(
                make_topic(
                    f"Qooxdoo v7.9.3 Coverage Matrix [Core {qx['coreRuntimeParityPct']}% / Widgets {qx['widgetBrowserParityPct']}% -> See Sheet 6]",
                    note_text=qx["summary"],
                    labels=["Core 100%", "Widgets 94%"],
                    markers=["flag-green", progress_marker(qx["widgetBrowserParityPct"])],
                )
            )

        p_note = (
            f"PRIMARY PATH:\n  {p['path']}\n\n"
            f"QUALITY:\n  {p['quality']}\n\n"
            f"BIG PICTURE ROLE:\n  {p['servesBigPicture']}\n\n"
            f"COMPLETION:\n  {pct}% Done\n\n"
            f"KEY REMAINING DELTA:\n  {p['delta']}"
        )
        pillar_branches.append(
            make_topic(
                f"{p['title']} ({pct}%)",
                note_text=p_note,
                labels=[f"{pct}% Done", p["quality"].split("(")[0].strip()],
                markers=[progress_marker(pct)],
                children=sub_nodes,
            )
        )

    root = make_topic(
        f"VCU & Ville UI Master Ecosystem ({meta['overallCompletionPct']}% Overall)",
        note_text=(
            f"Updated: {meta['updated']}\n"
            f"Active Climb: {meta['activeReleaseTarget']}\n\n"
            "6-Sheet Workbook Guide:\n"
            "  Sheet 1: Master 7-Pillar Ecosystem Map\n"
            "  Sheet 2: Attention Radar (P0 -> P2 + <2-min Toe-Holds)\n"
            "  Sheet 3: 7 West Texas Mountain Ranges Release Roadmap\n"
            "  Sheet 4: Where Everything Lives (3 Connected macOS Roots)\n"
            "  Sheet 5: Web Standards, Baseline 2025 & Baseline 2026 Matrix\n"
            "  Sheet 6: Qooxdoo v7.9.3 Core & Widget Coverage Matrix"
        ),
        labels=[f"Updated {meta['updated']}", "6-Sheet Edition"],
        structure_class="org.xmind.ui.map.unbalanced",
        children=pillar_branches,
    )
    return {"id": uid(), "class": "sheet", "title": "1. VCU & Ville UI Master Map", "rootTopic": root}


def build_sheet_2_attention(atlas: dict) -> dict:
    priority_markers = {
        "ATTN-01": ["priority-1", "flag-red"],
        "ATTN-02": ["priority-1", "flag-red"],
        "ATTN-03": ["priority-2", "flag-orange"],
        "ATTN-04": ["priority-2", "flag-orange"],
        "ATTN-05": ["priority-2", "flag-yellow"],
        "ATTN-06": ["priority-3", "flag-blue"],
        "ATTN-07": ["priority-3", "flag-blue"],
        "ATTN-08": ["priority-2", "flag-orange"],
    }
    attn_nodes = []
    for a in atlas["attentionRadar"]:
        pct = a["completionPct"]
        note = (
            f"PRIORITY: {a['priority']}\n"
            f"WHERE TO GO: {a['where']}\n"
            f"CURRENT COMPLETION: {pct}%\n\n"
            f"WHY IT NEEDS ATTENTION:\n  {a['whyUrgent']}\n\n"
            f"REMAINING DELTA TO DONE:\n  {a['delta']}\n\n"
            f"<2-MINUTE MICRO-SLICE TOE-HOLD (E9w8 Zero-Friction Entry):\n  {a['toeHoldUnder2Min']}"
        )
        children = [
            make_topic(f"Where: {a['where']}", markers=["symbol-info"]),
            make_topic(f"Remaining Delta: {a['delta']}", markers=[progress_marker(pct)]),
            make_topic(
                f"⚡ <2-Min Toe-Hold: {a['toeHoldUnder2Min']}",
                labels=["Start Here (<2 min)"],
                markers=["star-orange"],
            ),
        ]
        attn_nodes.append(
            make_topic(
                f"{a['id']}: {a['title']} [{pct}%]",
                note_text=note,
                labels=[a["priority"].split("—")[0].strip(), f"{pct}% Done"],
                markers=priority_markers.get(a["id"], ["priority-3"]),
                children=children,
            )
        )

    root = make_topic(
        "Attention Radar — Where to Navigate Back Right Now",
        note_text=(
            "Ranked P0 -> P2 so you never have to guess where your attention has highest leverage.\n"
            "Every item has an E9w8 <2-minute Toe-Hold child node so re-entry is effortless."
        ),
        labels=["Ranked P0 -> P2", "E9w8 Toe-Holds"],
        structure_class="org.xmind.ui.logic.right",
        children=attn_nodes,
    )
    return {"id": uid(), "class": "sheet", "title": "2. Attention Radar (Start Here)", "rootTopic": root}


def build_sheet_3_roadmap(atlas: dict) -> dict:
    range_nodes = []
    for m in atlas["mountainRoadmap"]:
        pct = m["completionPct"]
        markers = [progress_marker(pct)]
        if m["status"] == "ACTIVE CLIMB":
            markers.insert(0, "flag-red")
        elif m["status"] == "Summited":
            markers.insert(0, "flag-green")
        note = (
            f"RELEASE: {m['version']} — {m['codename']}\n"
            f"STATUS: {m['status']} ({pct}%)\n\n"
            f"SCOPE:\n  {m['theme']}\n\n"
            f"REMAINING DELTA:\n  {m['remainingDelta']}"
        )
        children = [
            make_topic(m["theme"]),
            make_topic(f"Delta: {m['remainingDelta']}"),
        ]
        range_nodes.append(
            make_topic(
                f"{m['order']}. {m['version']} {m['codename']} [{pct}%]",
                note_text=note,
                labels=[m["status"], f"{pct}%"],
                markers=markers,
                children=children,
            )
        )

    root = make_topic(
        "7 West Texas Mountain Ranges Release Roadmap (v0.1 -> v1.0 LTS)",
        note_text="Ordered from lowest elevation (Hueco 6,767 ft) to highest peak in Texas (Guadalupe 8,751 ft).",
        labels=["3 Summited", "Chisos v0.5 Active"],
        structure_class="org.xmind.ui.logic.right",
        children=range_nodes,
    )
    return {"id": uid(), "class": "sheet", "title": "3. Mountain Ranges Roadmap", "rootTopic": root}


def build_sheet_4_directories(atlas: dict) -> dict:
    inv = atlas["directoryInventory"]

    ville_children = [
        make_topic(
            f"{r['name']} — {r['category']}",
            note_text=f"Path: /Users/sqville/Documents/My Projects/ville/{r['name']}\nVerdict: {r['verdict']}",
            labels=[f"{r['pct']}%"],
            markers=[progress_marker(r["pct"])],
            children=[make_topic(r["verdict"])],
        )
        for r in inv["villeRepos"]
    ]

    herd_children = [
        make_topic(
            f"{h['name']} — {h['role']}",
            note_text=f"Path: /Users/sqville/Herd/{h['name']}\nStack: {h['stack']}",
            labels=[f"{h['pct']}%"],
            markers=["flag-red"] if "ATTN-01" in h["role"] else [progress_marker(h["pct"])],
            children=[make_topic(h["stack"])],
        )
        for h in inv["herdProjects"]
    ]

    vault_children = [
        make_topic(
            f"{v['name']} — {v['role']}",
            note_text=f"Vault Path: /Users/sqville/Documents/SQville/Ville Software/Ville Software/{v['name']}\nKey Notes: {v['notes']}",
            markers=["symbol-info"],
            children=[make_topic(v["notes"])],
        )
        for v in inv["vaultFolders"]
    ]

    root = make_topic(
        "Where Everything Lives — 3 Connected macOS Roots",
        note_text="Complete spatial directory index across Code, Herd, and Obsidian.",
        structure_class="org.xmind.ui.logic.right",
        children=[
            make_topic(
                "1. /Users/sqville/Documents/My Projects/ville (18 Repos)",
                labels=["Code & Framework"],
                children=ville_children,
            ),
            make_topic(
                "2. /Users/sqville/Herd (7 Laravel + Inertia Starters)",
                labels=["Full-Stack Apps"],
                children=herd_children,
            ),
            make_topic(
                "3. /Users/sqville/Documents/SQville/Ville Software (Obsidian Brain)",
                labels=["Strategy & Rules"],
                children=vault_children,
            ),
        ],
    )
    return {"id": uid(), "class": "sheet", "title": "4. Where Everything Lives", "rootTopic": root}


def build_sheet_5_web_standards(web_qx: dict) -> dict:
    ws = web_qx["webStandardsMatrix"]
    group_nodes = []
    for g in ws["groups"]:
        pct = g["completionPct"]
        item_nodes = []
        for it in g["items"]:
            is_live = it["status"].startswith("LIVE")
            is_parked = "PARKED" in it["status"]
            m = ["task-done"] if is_live else (["flag-blue"] if is_parked else ["task-half", "flag-orange"])
            note = (
                f"STANDARD / API:\n  {it['spec']}\n\n"
                f"MDN BASELINE TARGET:\n  {it['baseline']}\n\n"
                f"VILLE UI STATUS:\n  {it['status']}\n\n"
                f"WHERE IN CODE / VAULT:\n  {it['where']}\n\n"
                f"WHAT IT REPLACES IN LEGACY QOOXDOO:\n  {it['replaces']}"
            )
            item_nodes.append(
                make_topic(
                    it["spec"],
                    note_text=note,
                    labels=[it["baseline"], it["status"]],
                    markers=m,
                )
            )
        group_nodes.append(
            make_topic(
                f"{g['title']} ({pct}%)",
                note_text=g["notes"],
                labels=[g["status"], f"{pct}%"],
                markers=[progress_marker(pct)],
                children=item_nodes,
            )
        )

    root = make_topic(
        f"Ville UI Web Standards, Baseline 2025 ({ws['overallBaseline2025Pct']}%) & Baseline 2026 Matrix",
        note_text=ws["summary"],
        labels=[f"Baseline 2025: {ws['overallBaseline2025Pct']}%", "2026 Exceptions: 5 Live"],
        structure_class="org.xmind.ui.logic.right",
        children=group_nodes,
    )
    return {"id": uid(), "class": "sheet", "title": "5. Web Standards & Baseline 25-26", "rootTopic": root}


def build_sheet_6_qx79_coverage(web_qx: dict) -> dict:
    qx = web_qx["qx79CoverageMatrix"]
    cat_nodes = []
    for c in qx["categories"]:
        pct = c["coveragePct"]
        is_gap = c["id"] == "QX79-GAPS"
        markers = ["flag-red", progress_marker(pct)] if is_gap else [progress_marker(pct)]
        detail_nodes = [
            make_topic(
                d,
                markers=["flag-orange"] if d.startswith("GAP-") else ["symbol-right"],
            )
            for d in c["details"]
        ]
        cat_nodes.append(
            make_topic(
                f"{c['title']} ({pct}%)",
                note_text="\n\n".join(c["details"]),
                labels=[c["status"], f"{pct}%"],
                markers=markers,
                children=detail_nodes,
            )
        )

    root = make_topic(
        f"Qooxdoo v7.9.3 Coverage & Parity Matrix (Core {qx['coreRuntimeParityPct']}% · Widget Browser {qx['widgetBrowserParityPct']}%)",
        note_text=qx["summary"],
        labels=[f"Core Runtime: {qx['coreRuntimeParityPct']}%", f"Widget Browser: {qx['widgetBrowserParityPct']}%"],
        structure_class="org.xmind.ui.logic.right",
        children=cat_nodes,
    )
    return {"id": uid(), "class": "sheet", "title": "6. Qooxdoo v7.9 Coverage", "rootTopic": root}


def main() -> None:
    with open(ATLAS_JSON, "r", encoding="utf-8") as f:
        atlas = json.load(f)
    with open(WEB_QX_JSON, "r", encoding="utf-8") as f:
        web_qx = json.load(f)

    # Ensure ATTN-08 (Qx 7.9 compile.json remaining widget/model gaps) is present in atlas
    if not any(a["id"] == "ATTN-08" for a in atlas["attentionRadar"]):
        atlas["attentionRadar"].insert(
            5,
            {
                "id": "ATTN-08",
                "priority": "P1 — Final 6% Qooxdoo v7.9 Widget/Model Parity",
                "title": "Convert CheckedSelectBox, CheckedList & table.model.Remote (Unexclude in compile.json)",
                "where": "/Users/sqville/Documents/My Projects/ville/ville.CssUtilityClasses/compile.json",
                "completionPct": 40,
                "whyUrgent": "Qooxdoo v7.9 Widget Browser parity is already at 94%, with only CheckedSelectBox, CheckedList, and server-paginated table.model.Remote still sitting in compile.json's exclude list.",
                "delta": "Refactor CheckedSelectBox & CheckedList onto Path B MDataView + Popover, modernize table.model.Remote onto fetch() + AbortSignal, and remove all 3 from compile.json exclude.",
                "toeHoldUnder2Min": "Inspect source/class/ville/ui/form/CheckedSelectBox.js (first 60 lines) to see what qx.ui.* calls remain."
            },
        )
        atlas["webStandardsMatrix"] = web_qx["webStandardsMatrix"]
        atlas["qx79CoverageMatrix"] = web_qx["qx79CoverageMatrix"]
        with open(ATLAS_JSON, "w", encoding="utf-8") as wf:
            json.dump(atlas, wf, indent=2, ensure_ascii=False)

    sheets = [
        build_sheet_1_master(atlas, web_qx),
        build_sheet_2_attention(atlas),
        build_sheet_3_roadmap(atlas),
        build_sheet_4_directories(atlas),
        build_sheet_5_web_standards(web_qx),
        build_sheet_6_qx79_coverage(web_qx),
    ]

    content_bytes = json.dumps(sheets, indent=2, ensure_ascii=False).encode("utf-8")
    metadata_bytes = json.dumps(
        {
            "creator": {"name": "VCU Atlas Builder", "version": "1.1.0"},
            "activeSheetId": sheets[0]["id"],
        },
        indent=2,
    ).encode("utf-8")
    manifest_bytes = json.dumps(
        {
            "file-entries": {
                "content.json": {},
                "metadata.json": {},
                "manifest.json": {},
            }
        },
        indent=2,
    ).encode("utf-8")

    for out_path in OUTPUT_PATHS:
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            zf.writestr("content.json", content_bytes)
            zf.writestr("metadata.json", metadata_bytes)
            zf.writestr("manifest.json", manifest_bytes)
        size_kb = os.path.getsize(out_path) / 1024.0
        print(f"✅ Wrote 6-Sheet Xmind workbook: {out_path} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()

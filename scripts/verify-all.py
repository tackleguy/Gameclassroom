#!/usr/bin/env python3
"""
Automated QA harness for Nexus Arcade 200.
Verifies Hub UI, all 200 game covers, all 200 live game sessions (input + frames + non-blank canvas + 0 errors),
and captures showcase screenshots for visual inspection.
"""
import argparse
import json
import os
import sys
import time
from playwright.sync_api import sync_playwright

REPO = '/home/antigravity/tackleguy/Gameclassroom'
OUT_DIR = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/91486a8a-48a8-42aa-86c2-a88c530636af/scratch'

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--limit', type=int, default=0, help='Test only first N games (0=all)')
    parser.add_argument('--ids', type=str, default='', help='Comma-separated list of specific game IDs to test')
    parser.add_argument('--shots', action='store_true', help='Capture showcase screenshots')
    parser.add_argument('--expect', type=int, default=200, help='Expected catalog size')
    args = parser.parse_args()

    os.makedirs(OUT_DIR, exist_ok=True)
    page_errors = []
    console_errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 1440, 'height': 900})

        page.on('pageerror', lambda err: page_errors.append(str(err)))
        page.on('console', lambda msg: console_errors.append(msg.text) if msg.type == 'error' else None)

        page.goto(f'file://{REPO}/index.html')
        page.wait_for_timeout(800)

        # 1. Inspect catalog integrity
        info = page.evaluate("""() => {
            const ids = catalog.map(g => g.id);
            const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
            const cats = {};
            for (const g of catalog) cats[g.cat] = (cats[g.cat] || 0) + 1;
            const missingMastery = catalog.filter(g => !mastery[g.id] || mastery[g.id].length < 4).map(g => g.id);
            const missingTips = catalog.filter(g => !playTips[g.id]).map(g => g.id);
            const missingCtrl = catalog.filter(g => !controllerLayout[g.id]).map(g => g.id);
            const duoCount = catalog.filter(g => !!couch[g.id]).length;
            return {
                total: catalog.length,
                ids,
                dupes,
                cats,
                missingMastery,
                missingTips,
                missingCtrl,
                duoCount,
                hasSourceHTML: typeof sourceHTML === 'string' && sourceHTML.includes('<!doctype html>')
            };
        }""")

        print(f"Catalog total: {info['total']} (expected {args.expect}), 2P titles: {info['duoCount']}")
        print(f"Categories: {json.dumps(info['cats'])}")
        print(f"Dupes: {info['dupes']}")
        print(f"Missing mastery: {len(info['missingMastery'])} {info['missingMastery'][:10]}")
        print(f"Missing tips: {len(info['missingTips'])} {info['missingTips'][:10]}")
        print(f"Missing controller: {len(info['missingCtrl'])} {info['missingCtrl'][:10]}")
        print(f"about:blank sourceHTML ok: {info['hasSourceHTML']}")

        if args.shots:
            page.screenshot(path=f'{OUT_DIR}/qa_hub_main.png')
            # Test Cloak & return
            page.keyboard.press('Escape')
            page.wait_for_timeout(150)
            cloaked_vis = page.locator('#study').is_visible()
            page.keyboard.press('Escape')
            page.wait_for_timeout(150)
            print(f"Cloak toggle verified: {cloaked_vis}")

        # 2. Check all cover illustrations directly via illustrate() on an offscreen canvas
        cover_failures = page.evaluate("""(ids) => {
            const cv = document.createElement('canvas');
            const fails = [];
            for (const id of ids) {
                try {
                    cv.width = 300; cv.height = 160;
                    illustrate(cv, id, false, 0.4, { width: 300, height: 160 });
                    const ctx = cv.getContext('2d');
                    const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
                    const colors = new Set();
                    for (let i = 0; i < data.length; i += 4 * 23) {
                        colors.add(((data[i] >> 4) << 8) | ((data[i+1] >> 4) << 4) | (data[i+2] >> 4));
                    }
                    if (colors.size < 4) fails.push({ id, reason: 'low_color_cover:' + colors.size });
                } catch (e) {
                    fails.push({ id, reason: 'cover_throw:' + e.message });
                }
            }
            return fails;
        }""", info['ids'])
        print(f"Cover art check: {len(info['ids']) - len(cover_failures)}/{len(info['ids'])} passed. Failures: {cover_failures[:10]}")

        # 3. Test live gameplay for every selected game
        target_ids = [s.strip() for s in args.ids.split(',') if s.strip()] if args.ids else info['ids']
        if args.limit > 0:
            target_ids = target_ids[:args.limit]

        shot_ids = {'doom', 'guitar', 'poker', 'survivor', 'pvz', 'golf', 'bridge', 'sand', 'lantern', 'pool', 'keep', 'stack', 'chess', 'voxel', 'gridiron', 'slope'}
        game_failures = []
        t0 = time.time()

        for idx, gid in enumerate(target_ids, 1):
            err_before = len(page_errors) + len(console_errors)
            res = page.evaluate("""(gid) => {
                try {
                    const game = byId[gid];
                    if (!game) return { ok: false, reason: 'not_in_byId' };
                    if (active) back();
                    openGame(game, 'solo');
                    begin(true);
                    // Simulate 36 fixed ticks (~0.3s) with realistic inputs
                    const seqKeys = ['ArrowRight', 'Space', 'KeyD', 'ArrowUp', 'Enter'];
                    for (let i = 0; i < 36; i++) {
                        if (i === 5) { keys.add('ArrowRight'); session.key?.('ArrowRight'); }
                        if (i === 12) { keys.delete('ArrowRight'); keys.add('Space'); session.key?.('Space'); }
                        if (i === 16) { keys.delete('Space'); session.pointer?.('down', 480, 270, 0); }
                        if (i === 20) { session.pointer?.('move', 540, 250, 0); }
                        if (i === 24) { session.pointer?.('up', 540, 250, 0); }
                        if (state === 'running') tick(1/120);
                    }
                    release();
                    draw();
                    const data = ctx.getImageData(0, 0, 960, 540).data;
                    const colors = new Set();
                    for (let i = 0; i < data.length; i += 4 * 97) {
                        colors.add(((data[i] >> 4) << 8) | ((data[i+1] >> 4) << 4) | (data[i+2] >> 4));
                    }
                    const sc = score;
                    if (colors.size < 4) return { ok: false, reason: 'blank_or_flat_canvas:' + colors.size };
                    if (Number.isNaN(sc)) return { ok: false, reason: 'NaN_score' };
                    return { ok: true, colors: colors.size, score: sc };
                } catch (e) {
                    return { ok: false, reason: 'throw:' + (e && e.stack ? e.stack.split('\\n')[0] : String(e)) };
                }
            }""", gid)

            if args.shots and gid in shot_ids and res.get('ok'):
                page.wait_for_timeout(80)
                page.screenshot(path=f'{OUT_DIR}/qa_game_{gid}.png')

            # Exit back cleanly
            page.evaluate("() => { if (active) back(); }")

            err_after = len(page_errors) + len(console_errors)
            if not res.get('ok'):
                game_failures.append((gid, res.get('reason')))
            elif err_after > err_before:
                game_failures.append((gid, f"runtime_error: {(page_errors + console_errors)[-1]}"))

            if idx % 25 == 0 or idx == len(target_ids):
                print(f"  Tested {idx}/{len(target_ids)} games ({time.time() - t0:.1f}s), failures so far: {len(game_failures)}")

        browser.close()

    print("\n=== QA SUMMARY ===")
    print(f"Total games: {info['total']}")
    print(f"Cover failures: {len(cover_failures)}")
    print(f"Game failures: {len(game_failures)}")
    print(f"Page errors: {len(page_errors)}")
    print(f"Console errors: {len(console_errors)}")
    if game_failures:
        print("FAILED GAMES:")
        for gid, reason in game_failures:
            print(f"  - {gid}: {reason}")
    if page_errors:
        print("PAGE ERRORS:", page_errors[:10])

    ok = (
        info['total'] == args.expect
        and not info['dupes']
        and not cover_failures
        and not game_failures
        and not page_errors
    )
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()

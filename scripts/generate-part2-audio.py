"""
Generate natural multi-accent TOEIC Part 2 MP3 audio files using Microsoft Edge Neural TTS (edge-tts).

Usage:
  python scripts/generate-part2-audio.py
  python scripts/generate-part2-audio.py --set set1 --input src/data/part2Set1.json

Outputs 4 short MP3 files per question under public/audio/part2/<set>/:
  - <id>_prompt.mp3  (Question prompt)
  - <id>_a.mp3       (Option A, prefixed with "A.")
  - <id>_b.mp3       (Option B, prefixed with "B.")
  - <id>_c.mp3       (Option C, prefixed with "C.")

Existing MP3 files are skipped unless --force is passed.
"""

import argparse
import asyncio
import json
from pathlib import Path
import edge_tts

DEFAULT_VOICES = {
    "US": "en-US-AndrewNeural",
    "UK": "en-GB-SoniaNeural",
    "AU": "en-AU-WilliamNeural",
    "CA": "en-CA-ClaraNeural",
}


async def synth_one(text: str, voice: str, out_path: Path, force: bool, sem: asyncio.Semaphore):
    if out_path.exists() and out_path.stat().st_size > 1000 and not force:
        return False
    async with sem:
        last_err = None
        for attempt in range(4):
            try:
                communicate = edge_tts.Communicate(text=text, voice=voice, rate="+0%")
                await communicate.save(str(out_path))
                await asyncio.sleep(0.25)
                return True
            except Exception as err:
                last_err = err
                if out_path.exists():
                    out_path.unlink(missing_ok=True)
                await asyncio.sleep(1.5 * (attempt + 1))
        raise RuntimeError(f"Failed to synthesize {out_path.name} ({voice}): {last_err}")


async def run(input_path: Path, output_dir: Path, force: bool):
    data = json.loads(input_path.read_text(encoding="utf-8"))
    output_dir.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(2)

    tasks = []
    for q in data:
        qid = q["id"]
        voice = q.get("voice") or DEFAULT_VOICES.get(q.get("accent", "US"), "en-US-AndrewNeural")
        tasks.append(synth_one(q["prompt"], voice, output_dir / f"{qid}_prompt.mp3", force, sem))

        letters = ["A", "B", "C"]
        for idx, opt_text in enumerate(q["options"]):
            letter = letters[idx]
            spoken = f"{letter}. {opt_text}"
            tasks.append(
                synth_one(
                    spoken,
                    voice,
                    output_dir / f"{qid}_{letter.lower()}.mp3",
                    force,
                    sem,
                )
            )

    results = await asyncio.gather(*tasks)
    generated = sum(1 for r in results if r)
    skipped = len(results) - generated
    print(f"Done! Generated {generated} MP3 files, skipped {skipped} existing files -> {output_dir}")


def main():
    parser = argparse.ArgumentParser(description="Generate TOEIC Part 2 MP3 audio via edge-tts")
    parser.add_argument("--input", default="src/data/part2Set1.json", help="Path to Part 2 JSON file")
    parser.add_argument("--set", dest="set_name", default="set1", help="Output set folder name")
    parser.add_argument("--force", action="store_true", help="Overwrite existing MP3 files")
    args = parser.parse_args()

    root = Path(__file__).resolve().parent.parent
    input_path = root / args.input
    output_dir = root / "public" / "audio" / "part2" / args.set_name
    asyncio.run(run(input_path, output_dir, args.force))


if __name__ == "__main__":
    main()

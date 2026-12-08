"""Generate the course narration and scene timings from src/films/scripts.json."""

import argparse
from hashlib import file_digest, sha256
from importlib.metadata import version
import io
import json
from pathlib import Path
import subprocess
from tempfile import NamedTemporaryFile, TemporaryDirectory
import wave

from piper_tts import PiperVoice


ROOT = Path(__file__).resolve().parents[1]
FILMS = ROOT / 'src/films'
VOICES = {'zh-CN': 'zh_CN-huayan-medium', 'en': 'en_US-lessac-medium'}
CACHE = ROOT / '.cache/films'


class Narration:
    def __init__(self, model):
        self.model = model
        self.voice = None
        self.hits = 0
        self.generated = 0
        fingerprint = sha256(version('piper-tts').encode())
        for path in (model, model.with_suffix('.onnx.json')):
            with path.open('rb') as source:
                fingerprint.update(file_digest(source, 'sha256').digest())
        self.key = fingerprint.digest()

    def clip(self, text):
        key = sha256(self.key + text.encode('utf-8')).hexdigest()
        cached = CACHE / f'{key}.wav'
        try:
            data = cached.read_bytes()
        except FileNotFoundError:
            pass
        else:
            self.hits += 1
            return data

        if self.voice is None:
            self.voice = PiperVoice.load(str(self.model))
        buffer = io.BytesIO()
        with wave.open(buffer, 'wb') as output:
            self.voice.synthesize_wav(text, output)
        data = buffer.getvalue()
        CACHE.mkdir(parents=True, exist_ok=True)
        with NamedTemporaryFile(dir=CACHE, suffix='.tmp', delete=False) as pending:
            temporary = Path(pending.name)
        try:
            temporary.write_bytes(data)
            temporary.replace(cached)
        finally:
            temporary.unlink(missing_ok=True)
        self.generated += 1
        return data


def build_track(narration, scenes, locale, wav_path):
    starts = []
    with wave.open(str(wav_path), 'wb') as track:
        for scene in scenes:
            line = scene[locale]
            speech = narration.clip(line.get('speech', line['caption']))
            with wave.open(io.BytesIO(speech), 'rb') as clip:
                rate = clip.getframerate()
                if not starts:
                    track.setparams(clip.getparams())
                starts.append(round(track.tell() / rate, 3))
                track.writeframesraw(clip.readframes(clip.getnframes()))
                track.writeframesraw(bytes(int(rate * 0.45) * clip.getsampwidth() * clip.getnchannels()))
        return {'starts': starts, 'duration': round(track.tell() / rate, 3)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('models', type=Path, help='Directory containing both Piper models and their JSON configs')
    models = parser.parse_args().models
    scripts = json.loads((FILMS / 'scripts.json').read_text(encoding='utf-8'))
    timings = {lesson: {} for lesson in scripts}
    with TemporaryDirectory() as temp:
        for locale, model in VOICES.items():
            narration = Narration(models / f'{model}.onnx')
            for lesson, scenes in scripts.items():
                wav_path = Path(temp) / 'speech.wav'
                timings[lesson][locale] = build_track(narration, scenes, locale, wav_path)
                target = Path(temp) / f'{lesson}-{locale}.mp3'
                subprocess.run([
                    'ffmpeg', '-v', 'error', '-y', '-i', str(wav_path), '-af', 'loudnorm=I=-16:TP=-1.5',
                    '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', str(target),
                ], check=True)
                print(f'{target.name} {timings[lesson][locale]["duration"]:.1f}s', flush=True)
            print(f'{locale}: reused {narration.hits} clips, synthesized {narration.generated}', flush=True)
        assets = ROOT / 'public/films'
        assets.mkdir(parents=True, exist_ok=True)
        for target in Path(temp).glob('*.mp3'):
            (assets / target.name).write_bytes(target.read_bytes())
    (FILMS / 'timing.json').write_text(json.dumps(timings, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()

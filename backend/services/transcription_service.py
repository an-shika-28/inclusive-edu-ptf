
import os
from threading import Lock

_model = None
_model_lock = Lock()


def get_model():

    global _model

    if _model is None:
        from faster_whisper import WhisperModel

        _model = WhisperModel(
            os.getenv("WHISPER_MODEL", "base"),
            device="cpu",
            compute_type="int8",
            cpu_threads=2,
            num_workers=1
        )

    return _model


def transcribe_file(file_path):

    with _model_lock:

        model = get_model()

        segments, info = model.transcribe(
            str(file_path),
            beam_size=3,
            vad_filter=True,
            condition_on_previous_text=False
        )

        transcript_segments = []

        for segment in segments:

            text = segment.text.strip()

            if text:

                transcript_segments.append({
                    "start": round(segment.start, 3),
                    "end": round(segment.end, 3),
                    "text": text
                })

        transcript = "\n".join(
            segment["text"]
            for segment in transcript_segments
        )

        return {
            "transcript": transcript,
            "segments": transcript_segments,
            "language": info.language,
            "duration": round(info.duration, 2)
        }

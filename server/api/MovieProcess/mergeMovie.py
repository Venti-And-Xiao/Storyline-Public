from contextlib import ExitStack
from pathlib import Path

from moviepy import VideoFileClip, concatenate_videoclips


def merge_movie(movie_list, output_path):
    sources = [Path(path) for path in movie_list]
    if not sources:
        raise ValueError("至少需要一个视频片段")
    destination = Path(output_path).resolve()
    if any(source.resolve() == destination for source in sources):
        raise ValueError("输出文件不能覆盖输入片段")
    with ExitStack() as stack:
        clips = [stack.enter_context(VideoFileClip(str(path))) for path in sources]
        # Compose keeps different frame sizes aligned without stretching the input.
        merged = stack.enter_context(concatenate_videoclips(clips, method="compose"))
        merged.write_videofile(str(destination), logger=None)
    return output_path

from moviepy.video.io.VideoFileClip import VideoFileClip
from moviepy.video.io.ffmpeg_tools import ffmpeg_concatenate_videoclips


def merge_movie(movie_list, output_path):
    clips = [VideoFileClip(movie) for movie in movie_list]
    final_clip = ffmpeg_concatenate_videoclips(clips)
    final_clip.write_videofile(output_path)
    return output_path

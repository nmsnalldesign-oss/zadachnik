import argparse
import os
import sys
from moviepy.editor import VideoFileClip, concatenate_videoclips

def main():
    parser = argparse.ArgumentParser(description="Склеивание нескольких видео")
    parser.add_argument("--files", nargs='+', required=True, help="Список файлов для склейки")
    parser.add_argument("--output", required=True, help="Путь для сохранения")
    parser.add_argument("--method", default="compose", choices=["compose", "chain"], help="Метод склейки")

    args = parser.parse_args()

    clips = []
    for f in args.files:
        if os.path.exists(f):
            print(f"Загрузка: {f}")
            clips.append(VideoFileClip(f))
        else:
            print(f"Предупреждение: Файл {f} не найден, пропускаю.")

    if not clips:
        print("Ошибка: Нет файлов для склейки")
        sys.exit(1)

    print(f"--- Склеивание {len(clips)} роликов... ---")
    final_clip = concatenate_videoclips(clips, method=args.method)
    
    print(f"--- Рендеринг... ---")
    final_clip.write_videofile(args.output, codec="libx264", audio_codec="aac")
    print(f"✅ Готово! Файл сохранен: {args.output}")

if __name__ == "__main__":
    main()

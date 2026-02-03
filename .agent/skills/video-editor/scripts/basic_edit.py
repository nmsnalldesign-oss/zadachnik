import argparse
import sys
import os
from moviepy.editor import VideoFileClip, AudioFileClip, CompositeVideoClip

def time_to_seconds(t):
    if not t:
        return None
    if ":" in t:
        parts = t.split(":")
        if len(parts) == 2:
            return int(parts[0]) * 60 + float(parts[1])
        elif len(parts) == 3:
            return int(parts[0]) * 3600 + int(parts[1]) * 60 + float(parts[2])
    return float(t)

def main():
    parser = argparse.ArgumentParser(description="Базовый видеомонтаж от Antigravity")
    parser.add_argument("--input", required=True, help="Путь к исходному видео")
    parser.add_argument("--output", required=True, help="Путь для сохранения")
    parser.add_argument("--start", help="Начало (сек или MM:SS)")
    parser.add_argument("--end", help="Конец (сек или MM:SS)")
    parser.add_argument("--music", help="Путь к аудио")
    parser.add_argument("--volume", type=float, default=0.2, help="Громкость фоновой музыки (0.0 - 1.0)")
    parser.add_argument("--resize", help="Изменить размер (например, 1080x1920)")

    args = parser.parse_args()

    if not os.path.exists(args.input):
        print(f"Ошибка: Файл {args.input} не найден")
        sys.exit(1)

    print(f"--- Загрузка видео: {args.input} ---")
    video = VideoFileClip(args.input)

    # Обрезка
    start_s = time_to_seconds(args.start)
    end_s = time_to_seconds(args.end)
    
    if start_s or end_s:
        print(f"--- Обрезка: {start_s}s -> {end_s if end_s else 'конец'}s ---")
        video = video.subclip(start_s, end_s)

    # Ресайз
    if args.resize:
        w, h = map(int, args.resize.split('x'))
        print(f"--- Ресайз до: {w}x{h} ---")
        video = video.resize(newsize=(w, h))

    # Музыка
    if args.music:
        if os.path.exists(args.music):
            print(f"--- Наложение музыки: {args.music} (громкость {args.volume}) ---")
            audio = AudioFileClip(args.music).volumex(args.volume)
            # Зацикливаем или обрезаем музыку под длину видео
            if audio.duration < video.duration:
                # В текущей версии просто продлеваем или оставляем как есть
                # Для простоты обрежем видео или музыку
                pass
            audio = audio.set_duration(video.duration)
            
            # Смешиваем оригинальный звук и новую музыку
            new_audio = CompositeAudioClip([video.audio, audio]) if video.audio else audio
            video = video.set_audio(new_audio)
        else:
            print(f"Предупреждение: Аудио файл {args.music} не найден")

    print(f"--- Рендеринг финального видео... ---")
    video.write_videofile(args.output, codec="libx264", audio_codec="aac", temp_audiofile="temp-audio.m4a", remove_temp=True)
    print(f"✅ Готово! Файл сохранен: {args.output}")

if __name__ == "__main__":
    from moviepy.audio.AudioClip import CompositeAudioClip
    main()

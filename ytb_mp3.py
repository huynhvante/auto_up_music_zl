from pathlib import Path
import yt_dlp

def download_youtube_mp3(url, output_dir="/home/hvt/code/tool/music"):
    output_path = Path(output_dir)
    output_path.mkdir(exist_ok=True)

    ydl_opts = {
        "format": "bestaudio/best",
        "outtmpl": str(output_path / "%(title)s.%(ext)s"),
        "postprocessors": [
            {
                "key": "FFmpegExtractAudio",
                "preferredcodec": "mp3",
                "preferredquality": "192",
            }
        ],
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.download([url])

    print("Hoàn thành!")

def main():
    url = r'/home/hvt/code/tool/zalobot/link.txt'
    with open(url, 'r') as file:
        for line in file:
            line = line.strip()
            if line:
                download_youtube_mp3(line)

if __name__ == "__main__":
    main()
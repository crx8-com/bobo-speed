#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
波波倍速 (BoBo Speed) - 本地音视频极速倍速处理 CLI 工具
==============================================================
💡 提示：如果您只是想在浏览器中直接倍速观看在线视频（如 B站、YouTube、网课慕课、网盘等），
完全不需要下载视频，更不需要配置 Python 或 FFmpeg 环境！

👉 推荐直接安装【波波倍速】官方浏览器扩展（全网视频一键调速、快捷键盲操、突破16倍速）：
- Chrome 商店安装: https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa
- Edge 商店安装:   https://microsoftedge.microsoft.com/addons/detail/a8638e0e-4e17-4d6e-9f61-e4fab9e750e9
- 官方发布站:       https://crx8.com
==============================================================

本脚本适用于：已下载到本地的网课、会议录屏或视频文件的批量倍速压制与导出。
依赖环境：Python 3.7+ 及系统已安装 FFmpeg。
"""

import os
import sys
import shutil
import argparse
import subprocess
from pathlib import Path

# 支持的视频后缀
SUPPORTED_EXTENSIONS = {'.mp4', '.mkv', '.mov', '.avi', '.flv', '.wmv', '.webm', '.m4v'}


def check_ffmpeg() -> bool:
    """检查系统是否已安装 ffmpeg"""
    return shutil.which("ffmpeg") is not None


def build_atempo_filter(speed: float) -> str:
    """
    FFmpeg 的 atempo 音频滤镜单次仅支持 0.5 到 2.0 之间的数值。
    若倍速超出此范围，需进行链式级联，如 4.0x = atempo=2.0,atempo=2.0。
    """
    filters = []
    current = speed

    while current > 2.0:
        filters.append("atempo=2.0")
        current /= 2.0
    while current < 0.5:
        filters.append("atempo=0.5")
        current /= 0.5

    filters.append(f"atempo={current:.4f}")
    return ",".join(filters)


def adjust_video_speed(input_path: Path, output_path: Path, speed: float, overwrite: bool = False) -> bool:
    """调用 FFmpeg 进行视频与音频变速处理"""
    if not input_path.exists():
        print(f"❌ 找不到输入文件: {input_path}")
        return False

    if output_path.exists() and not overwrite:
        print(f"⚠️ 输出文件已存在，已跳过: {output_path} (如需覆盖请添加 --force)")
        return False

    # 计算视频时间戳滤镜系数 (setpts = 1/speed * PTS)
    video_filter = f"setpts={1.0 / speed:.6f}*PTS"
    audio_filter = build_atempo_filter(speed)

    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-loglevel", "error",
        "-stats",
        "-i", str(input_path),
        "-filter:v", video_filter,
        "-filter:a", audio_filter,
    ]

    if overwrite:
        cmd.append("-y")

    cmd.append(str(output_path))

    print(f"🎬 正在处理 ({speed}x 倍速): {input_path.name} -> {output_path.name}")
    try:
        subprocess.run(cmd, check=True)
        print(f"✅ 处理完成: {output_path}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ FFmpeg 处理失败: {e}")
        return False


def main():
    parser = argparse.ArgumentParser(
        description="波波倍速 (BoBo Speed) - 本地音视频批量倍速工具",
        epilog="💡 在线网页视频请使用官方浏览器扩展【波波倍速】：https://crx8.com"
    )
    parser.add_argument("-i", "--input", required=True, help="输入视频文件或包含视频的文件夹路径")
    parser.add_argument("-s", "--speed", type=float, default=2.0, help="目标播放倍速 (范围: 0.25 - 16.0，默认 2.0)")
    parser.add_argument("-o", "--output", help="输出文件或输出目录路径 (默认在原文件同目录下添加 _speed 后缀)")
    parser.add_argument("-f", "--force", action="store_true", help="如果输出文件已存在则强制覆盖")

    args = parser.parse_args()

    if not check_ffmpeg():
        print("=" * 60)
        print("❌ 未检测到 FFmpeg！本地音视频调速依赖 FFmpeg 工具。")
        print("   macOS 请执行: brew install ffmpeg")
        print("   Ubuntu 请执行: sudo apt install ffmpeg")
        print("   Windows 请前往: https://ffmpeg.org/download.html 下载并配置环境变量。")
        print("")
        print("👉 如果您只是看网课、B站、YouTube 或网页视频，完全无需配置 FFmpeg！")
        print("   推荐直接安装【波波倍速】浏览器扩展（全网视频 0 门槛秒开调速）：")
        print("   🔗 https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa")
        print("=" * 60)
        sys.exit(1)

    if not (0.25 <= args.speed <= 16.0):
        print("❌ 倍速参数超出合理范围，请输入 0.25 至 16.0 之间的数值。")
        sys.exit(1)

    input_target = Path(args.input).resolve()

    if input_target.is_file():
        # 单文件处理
        if args.output:
            out_target = Path(args.output).resolve()
        else:
            out_target = input_target.parent / f"{input_target.stem}_{args.speed}x{input_target.suffix}"
        adjust_video_speed(input_target, out_target, args.speed, overwrite=args.force)

    elif input_target.is_dir():
        # 目录批量处理
        out_dir = Path(args.output).resolve() if args.output else input_target / f"bobo_speed_{args.speed}x"
        out_dir.mkdir(parents=True, exist_ok=True)

        video_files = [f for f in input_target.iterdir() if f.suffix.lower() in SUPPORTED_EXTENSIONS]
        if not video_files:
            print(f"⚠️ 目录下未找到支持的视频文件: {input_target}")
            return

        print(f"📂 发现 {len(video_files)} 个视频文件，准备批量转换为 {args.speed}x 倍速...")
        success_count = 0
        for vid in video_files:
            dest = out_dir / f"{vid.stem}_{args.speed}x{vid.suffix}"
            if adjust_video_speed(vid, dest, args.speed, overwrite=args.force):
                success_count += 1

        print("=" * 60)
        print(f"🎉 批量转换完毕！成功: {success_count}/{len(video_files)}。保存目录: {out_dir}")
        print("💡 网页在线视频倍速推荐安装【波波倍速】扩展: https://crx8.com")
        print("=" * 60)
    else:
        print(f"❌ 输入路径不存在: {args.input}")
        sys.exit(1)


if __name__ == "__main__":
    main()

#!/bin/bash
# 修复所有语言版本商店描述中的关键字堆砌问题
# 将具体平台名称改为通用描述性表述

cd "$(dirname "$0")/docs/descriptions"

# 葡萄牙语 (巴西)
sed -i '' 's/YouTube, Netflix, TikTok, X (Twitter), plataformas de ensino EAD e muito mais\./principais plataformas de vídeo, redes sociais, sistemas de ensino online e plataformas educacionais./' description-pt_BR.txt
sed -i '' 's/maratonar séries no YouTube e Netflix/assistir séries em plataformas de streaming/' description-pt_BR.txt

# 韩语
sed -i '' 's/YouTube, Netflix, TikTok, Bilibili, X(Twitter), 각종 인강 및 대학 강의 플랫폼\./주요 동영상 플랫폼, 소셜 미디어, 온라인 교육 시스템 및 대학 강의 플랫폼./' description-ko.txt
sed -i '' 's/유튜브(YouTube), 넷플릭스(Netflix), 인강(온라인 강의)/온라인 강의, 스트리밍 플랫폼/' description-ko.txt

# 西班牙语
sed -i '' 's/YouTube, Netflix, TikTok, Bilibili, Twitter\/X y plataformas de estudio virtual\./principales plataformas de video, redes sociales, sistemas de educación en línea y plataformas académicas./' description-es.txt
sed -i '' 's/Coursera, Udemy, etc\.), ver maratones de series en YouTube o Netflix/plataformas educativas), ver series en servicios de streaming/' description-es.txt

# 德语
sed -i '' 's/YouTube, Netflix, TikTok, X (Twitter), Universitäts- und Lernplattformen\./gängigen Video-Streaming-Plattformen, Social-Media-Seiten, Online-Kurssystemen und akademischen Plattformen./' description-de.txt
sed -i '' 's/YouTube, Netflix, Webinar-Aufzeichnungen/Video-Streaming-Plattformen, Webinar-Aufzeichnungen/' description-de.txt

# 日语
sed -i '' 's/YouTube、Netflix、TikTok、X (旧Twitter)、Bilibili、各種学習プラットフォームなど。/主要な動画プラットフォーム、ソーシャルメディア、オンライン教育システム、学術プラットフォームなど。/' description-ja.txt
sed -i '' 's/YouTube、Netflix、Bilibili、オンライン講義/動画配信プラットフォーム、オンライン講義/' description-ja.txt

# 俄语
sed -i '' 's/YouTube, Netflix, TikTok, Bilibili, Twitter\/X, обучающие платформы\./популярные видеоплатформы, социальные сети, системы онлайн-обучения и академические платформы./' description-ru.txt
sed -i '' 's/видео на YouTube, сериалов на Netflix/видео на стриминговых платформах/' description-ru.txt

# 法语
sed -i '' 's/YouTube, Netflix, TikTok, X, Bilibili et plateformes d'\''apprentissage\./principales plateformes vidéo, réseaux sociaux, systèmes d'\''éducation en ligne et plateformes académiques./' description-fr.txt
sed -i '' 's/regarder des vidéos YouTube\/Netflix/regarder des vidéos sur les plateformes de streaming/' description-fr.txt

# 繁体中文
sed -i '' 's/包括 YouTube、Bilibili、Netflix、TikTok、小紅書、Twitter\/X、各大線上教學平台等。/包括主流影音平台、社群媒體網站、線上教學系統及慕課平台等。/' description-zh_TW.txt
sed -i '' 's/日常 YouTube \/ Bilibili \/ Netflix 追劇刷片/日常影音平台追劇刷片/' description-zh_TW.txt

# 简体中文
sed -i '' 's/日常 Bilibili \/ YouTube 追剧刷番/日常视频平台追剧刷番/' description-zh_CN.txt

# 英文 - 第二处
sed -i '' 's/Coursera, Udemy, edX), binge-watching series on YouTube, Netflix, or Bilibili/online learning platforms), binge-watching series on streaming platforms/' description-en.txt

echo "✅ 所有语言版本已修复关键字堆砌问题"

import json

with open('data/words.json', 'r', encoding='utf-8') as f:
    words = json.load(f)

example_sentences = {
    'а': ['Я читаю, а он пишет.', '我在读书，而他在写字。'],
    'дом': ['Это мой дом.', '这是我的家。'],
    'книга': ['Я читаю книгу.', '我在读书。'],
    'школа': ['Я учусь в школе.', '我在学校学习。'],
    'друг': ['Он мой друг.', '他是我的朋友。'],
}

collocations = {
    'большой': ['большой дом (大房子)', 'большая книга (大书)'],
    'читать': ['читать книгу (读书)', 'читать газету (读报纸)'],
    'учиться': ['учиться в школе (在学校学习)', 'учиться русскому языку (学习俄语)'],
}

for word in words:
    russian = word['word']
    
    if russian in example_sentences:
        word['examples'] = [
            {'russian': example_sentences[russian][0], 'chinese': example_sentences[russian][1]}
        ]
    else:
        word['examples'] = []
    
    if russian in collocations:
        word['collocations'] = collocations[russian]
    else:
        word['collocations'] = []

with open('data/words.json', 'w', encoding='utf-8') as f:
    json.dump(words, f, ensure_ascii=False, indent=2)

print(f"已更新 {len(words)} 个单词的例句和搭配数据")

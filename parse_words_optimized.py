from docx import Document
import json
import re

doc = Document('/Users/ecloud/Downloads/cursor/七八九必修123选必修1234总单词1967个.docx')

words = []
current_grade = ""

def extract_part_of_speech(text):
    """提取词性标注"""
    pos_patterns = ['[名]', '[动]', '[形]', '[副]', '[代]', '[介]', '[连]', '[叹]', '[数]', '[阴]', '[阳]', '[中]', '[复]']
    for pos in pos_patterns:
        if pos in text:
            return pos.strip('[]')
    return ''

def clean_meaning(text):
    """清理中文释义，移除词性标注和额外信息"""
    text = re.sub(r'\[.*?\]', '', text)
    text = re.sub(r'//.*', '', text)
    text = text.strip()
    return text

for para in doc.paragraphs:
    text = para.text.strip()
    if not text:
        continue
    
    if "年级" in text or "必修" in text or "选必修" in text:
        current_grade = text
        continue
    
    if len(text) == 1 and text.isalpha():
        continue
    
    parts = text.split()
    if len(parts) >= 2:
        russian_word = parts[0].replace('*', '').strip()
        
        remaining = ' '.join(parts[1:])
        lesson_num = None
        
        for i in range(len(parts) - 1, 0, -1):
            if parts[i].isdigit():
                lesson_num = parts[i]
                remaining = ' '.join(parts[1:i])
                break
        
        part_of_speech = extract_part_of_speech(remaining)
        chinese_meaning = clean_meaning(remaining)
        
        if chinese_meaning:
            words.append({
                'id': len(words) + 1,
                'word': russian_word,
                'meaning': chinese_meaning,
                'partOfSpeech': part_of_speech,
                'grade': current_grade,
                'lesson': lesson_num,
                'examples': [],
                'collocations': []
            })

with open('data/words.json', 'w', encoding='utf-8') as f:
    json.dump(words, f, ensure_ascii=False, indent=2)

print(f"成功解析 {len(words)} 个单词")
print("\n前10个单词示例:")
for w in words[:10]:
    print(f"{w['word']} -> {w['meaning']} ({w['partOfSpeech']})")

from docx import Document
import json

doc = Document('/Users/ecloud/Downloads/cursor/七八九必修123选必修1234总单词1967个.docx')

words = []
current_grade = ""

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
        russian_word = parts[0]
        lesson_num = None
        chinese_meaning = []
        
        for i, part in enumerate(parts[1:], 1):
            if part.isdigit():
                lesson_num = part
                chinese_meaning = ' '.join(parts[1:i])
                break
        
        if not lesson_num and len(parts) > 1:
            chinese_meaning = ' '.join(parts[1:])
        
        words.append({
            'id': len(words) + 1,
            'word': russian_word,
            'meaning': chinese_meaning,
            'grade': current_grade,
            'lesson': lesson_num,
            'partOfSpeech': '',
            'examples': [],
            'collocations': []
        })

with open('data/words.json', 'w', encoding='utf-8') as f:
    json.dump(words, f, ensure_ascii=False, indent=2)

print(f"成功解析 {len(words)} 个单词")

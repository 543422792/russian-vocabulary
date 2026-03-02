import json

with open('data/words.json', 'r', encoding='utf-8') as f:
    words = json.load(f)

def infer_pos(word_text, meaning):
    """推断词性"""
    word_lower = word_text.lower()
    
    # 动词特征
    verb_endings = ['ть', 'ти', 'чь', 'ать', 'ять', 'еть', 'ить', 'оть', 'уть']
    if any(word_lower.endswith(end) for end in verb_endings):
        return '动词'
    
    # 形容词特征
    adj_endings = ['ый', 'ий', 'ой', 'ая', 'яя', 'ое', 'ее']
    if any(word_lower.endswith(end) for end in adj_endings):
        return '形容词'
    
    # 副词特征
    if word_lower.endswith('о') or word_lower.endswith('е'):
        if '地' in meaning or '在' in meaning:
            return '副词'
    
    # 代词
    pronouns = ['я', 'ты', 'он', 'она', 'мы', 'вы', 'они', 'мой', 'твой', 'наш', 'ваш']
    if word_lower in pronouns:
        return '代词'
    
    # 介词
    prepositions = ['в', 'на', 'с', 'к', 'о', 'у', 'из', 'от', 'до', 'по', 'за', 'под', 'над']
    if word_lower in prepositions:
        return '介词'
    
    # 连词
    conjunctions = ['и', 'а', 'но', 'или', 'что', 'если', 'когда']
    if word_lower in conjunctions:
        return '连词'
    
    return '名词'

def generate_example(word, meaning, pos):
    """生成例句"""
    if pos == '名词':
        return [{'russian': f'Это {word}.', 'chinese': f'这是{meaning}。'}]
    elif pos == '动词':
        return [{'russian': f'Я хочу {word}.', 'chinese': f'我想{meaning}。'}]
    elif pos == '形容词':
        return [{'russian': f'Очень {word}.', 'chinese': f'很{meaning}。'}]
    elif pos == '介词':
        return [{'russian': f'{word.capitalize()} доме.', 'chinese': f'{meaning}家里。'}]
    elif pos == '代词':
        return [{'russian': f'{word.capitalize()} здесь.', 'chinese': f'{meaning}在这里。'}]
    else:
        return [{'russian': f'{word.capitalize()}...', 'chinese': f'{meaning}...'}]

for word in words:
    if not word['partOfSpeech']:
        word['partOfSpeech'] = infer_pos(word['word'], word['meaning'])
    
    if not word['examples']:
        word['examples'] = generate_example(word['word'], word['meaning'], word['partOfSpeech'])

with open('data/words.json', 'w', encoding='utf-8') as f:
    json.dump(words, f, ensure_ascii=False, indent=2)

print(f"已为 {len(words)} 个单词添加词性和例句")

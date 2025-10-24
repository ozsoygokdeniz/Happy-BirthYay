// Single Responsibility Principle: Bu sınıf sadece emoji işlemleriyle ilgilenir
class EmojiService {
  constructor() {
    this.emojiCategories = {
      people: [
        '👶', '🧒', '👦', '👧', '🧑', '👱', '👨', '🧔', '👩', '🧓', '👴', '👵',
        '👮', '👷', '💂', '🕵', '👩‍⚕️', '👨‍⚕️', '👩‍🌾', '👨‍🌾', '👩‍🍳', '👨‍🍳',
        '👩‍🎓', '👨‍🎓', '👩‍🎤', '👨‍🎤', '👩‍🏫', '👨‍🏫', '👩‍🏭', '👨‍🏭',
        '👩‍💻', '👨‍💻', '👩‍💼', '👨‍💼', '👩‍🔧', '👨‍🔧', '👩‍🔬', '👨‍🔬',
        '👩‍🎨', '👨‍🎨', '👩‍🚒', '👨‍🚒', '👩‍✈️', '👨‍✈️', '👩‍🚀', '👨‍🚀',
        '👸', '🤴', '👰', '🤵', '🤱', '🤰', '👼', '🎅', '🤶'
      ],
      faces: [
        '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊',
        '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙', '😋', '😛', '😜', '🤪',
        '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏',
        '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕'
      ],
      animals: [
        '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮',
        '🐷', '🐽', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🐔', '🐧', '🐦', '🐤',
        '🐣', '🐥', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛',
        '🦋', '🐌', '🐚', '🐞', '🐜', '🦗', '🕷', '🦂', '🐢', '🐍', '🦎', '🦖'
      ]
    };
  }

  // Rastgele emoji getir
  getRandomEmoji(category = null) {
    if (category && this.emojiCategories[category]) {
      const emojis = this.emojiCategories[category];
      return emojis[Math.floor(Math.random() * emojis.length)];
    }

    // Tüm kategorilerden rastgele seç
    const allEmojis = Object.values(this.emojiCategories).flat();
    return allEmojis[Math.floor(Math.random() * allEmojis.length)];
  }

  // Belirli sayıda rastgele emoji getir
  getRandomEmojis(count, category = null) {
    const emojis = [];
    for (let i = 0; i < count; i++) {
      emojis.push(this.getRandomEmoji(category));
    }
    return emojis;
  }

  // İsme göre uygun emoji öner (basit algoritma)
  suggestEmojiForName(name) {
    if (!name) return this.getRandomEmoji();

    const firstLetter = name.toLowerCase()[0];
    
    // Basit bir algoritma: ismin ilk harfine göre kategori seç
    if (['a', 'e', 'i', 'o', 'u'].includes(firstLetter)) {
      return this.getRandomEmoji('people');
    } else if (['b', 'c', 'd', 'f', 'g'].includes(firstLetter)) {
      return this.getRandomEmoji('faces');
    } else {
      return this.getRandomEmoji('animals');
    }
  }

  // Mevcut emojileri kontrol et ve eksik olanları ekle
  ensureEmojiForBirthday(birthday) {
    if (!birthday.emoji) {
      return {
        ...birthday,
        emoji: this.suggestEmojiForName(birthday.name)
      };
    }
    return birthday;
  }

  // Tüm kategorileri getir
  getAllCategories() {
    return Object.keys(this.emojiCategories);
  }

  // Belirli kategorideki tüm emojileri getir
  getEmojisByCategory(category) {
    return this.emojiCategories[category] || [];
  }
}

export default new EmojiService();
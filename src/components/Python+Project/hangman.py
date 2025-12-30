import random

words = [
    "python", "hangman", "programming", "developer", "challenge",
    "computer", "keyboard", "internet", "software", "hardware",
    "algorithm", "function", "variable", "database", "network",
    "browser", "website", "application", "interface", "password",
    "security", "encryption", "technology", "innovation", "digital",
    "monitor", "processor", "memory", "storage", "language",
    "framework", "library", "module", "package", "server"
]
word = random.choice(words)
guessed = []
wrong = 0
max_wrong = 10
hints = 2

# Dictionary of hints for each word
word_hints = {
    "python": [
        "Hint: What is a popular programming language named after a snake?",
        "Hint: This word starts with 'p' and is used by many data scientists."
    ],
    "hangman": [
        "Hint: What game are you currently playing?",
        "Hint: This word describes a classic word-guessing game."
    ],
    "programming": [
        "Hint: What do developers do to create software?",
        "Hint: This word describes writing code for computers."
    ],
    "developer": [
        "Hint: What do you call someone who builds software applications?",
        "Hint: This person writes code and creates digital solutions."
    ],
    "challenge": [
        "Hint: What is a difficult task that tests your abilities?",
        "Hint: This word means something that is hard to accomplish."
    ],
    "computer": [
        "Hint: What electronic device are you using right now?",
        "Hint: This machine processes data and runs programs."
    ],
    "keyboard": [
        "Hint: What do you use to type letters and numbers?",
        "Hint: This input device has keys arranged in rows."
    ],
    "internet": [
        "Hint: What connects computers worldwide?",
        "Hint: This global network allows you to browse websites."
    ],
    "software": [
        "Hint: What are programs and applications called?",
        "Hint: This is the non-physical part of a computer system."
    ],
    "hardware": [
        "Hint: What are the physical components of a computer?",
        "Hint: This includes things like CPU, RAM, and motherboard."
    ],
    "algorithm": [
        "Hint: What is a step-by-step procedure to solve a problem?",
        "Hint: Programmers use this to create efficient solutions."
    ],
    "function": [
        "Hint: What is a reusable block of code in programming?",
        "Hint: This performs a specific task when called."
    ],
    "variable": [
        "Hint: What stores data values in programming?",
        "Hint: This can change its value during program execution."
    ],
    "database": [
        "Hint: Where is information stored and organized?",
        "Hint: This system manages large amounts of data."
    ],
    "network": [
        "Hint: What connects multiple devices together?",
        "Hint: This allows computers to communicate with each other."
    ],
    "browser": [
        "Hint: What application do you use to view websites?",
        "Hint: Chrome, Firefox, and Safari are examples of this."
    ],
    "website": [
        "Hint: What is a collection of web pages on the internet?",
        "Hint: You visit this using a web browser."
    ],
    "application": [
        "Hint: What is a program designed for end users?",
        "Hint: This software performs specific tasks for users."
    ],
    "interface": [
        "Hint: What is the point of interaction between user and system?",
        "Hint: This is how you interact with software or hardware."
    ],
    "password": [
        "Hint: What secret code protects your accounts?",
        "Hint: You need this to log into secure systems."
    ],
    "security": [
        "Hint: What protects systems from threats and attacks?",
        "Hint: This ensures data and systems are safe."
    ],
    "encryption": [
        "Hint: What process converts data into a secret code?",
        "Hint: This protects sensitive information from unauthorized access."
    ],
    "technology": [
        "Hint: What is the application of scientific knowledge?",
        "Hint: This includes tools, machines, and systems."
    ],
    "innovation": [
        "Hint: What is the introduction of something new or improved?",
        "Hint: This drives progress and creates new solutions."
    ],
    "digital": [
        "Hint: What describes data stored in binary format?",
        "Hint: This is the opposite of analog."
    ],
    "monitor": [
        "Hint: What displays the output from your computer?",
        "Hint: This screen shows what you're working on."
    ],
    "processor": [
        "Hint: What is the brain of the computer?",
        "Hint: This component executes instructions and processes data."
    ],
    "memory": [
        "Hint: What temporarily stores data while the computer is running?",
        "Hint: RAM is a type of this."
    ],
    "storage": [
        "Hint: Where is data permanently saved on a computer?",
        "Hint: Hard drives and SSDs are examples of this."
    ],
    "language": [
        "Hint: What do programmers use to write code?",
        "Hint: Python, Java, and C++ are examples of this."
    ],
    "framework": [
        "Hint: What provides a foundation for building applications?",
        "Hint: This structure simplifies software development."
    ],
    "library": [
        "Hint: What is a collection of pre-written code?",
        "Hint: Programmers import this to use existing functions."
    ],
    "module": [
        "Hint: What is a file containing Python code?",
        "Hint: This can be imported and used in other programs."
    ],
    "package": [
        "Hint: What is a collection of related modules?",
        "Hint: This organizes code into a directory structure."
    ],
    "server": [
        "Hint: What provides services or resources to other computers?",
        "Hint: This computer hosts websites and applications."
    ]
}

def update_display():
    display = " ".join([l if l in guessed else "_" for l in word])
    print(f"\nWord: {display}")
    print(f"Tries left: {max_wrong - wrong}")
    print(f"Hints left: {hints}")
    wrong_letters = [l for l in guessed if l not in word]
    if wrong_letters:
        print(f"Wrong guesses: {', '.join(wrong_letters)}")

def guess_letter():
    global wrong, hints
    letter = input("Enter a letter (or 'hint' for a hint): ").lower().strip()
    
    if letter == "hint":
        if hints > 0:
            if word in word_hints:
                available_hints = word_hints[word]
                hint_index = 2 - hints  # Use different hint each time
                if hint_index < len(available_hints):
                    print(f"\n{available_hints[hint_index]}")
                else:
                    print(f"\n{available_hints[-1]}")  # Use last hint if more requests
                hints -= 1
                update_display()
            else:
                print("No hints available for this word!")
        else:
            print("No hints left!")
        return
    
    if len(letter) != 1 or not letter.isalpha():
        print("Error: Enter a single letter!")
        return
    
    if letter in guessed:
        print("Error: Already guessed!")
        return
    
    guessed.append(letter)
    
    if letter not in word:
        wrong += 1
        print("Wrong guess!")
    else:
        print("Correct guess!")
    
    update_display()
    check_win_loss()

def check_win_loss():
    if "_" not in [l if l in guessed else "_" for l in word]:
        print(f"\n🎉 You won! The word was: {word}")
        return True
    elif wrong >= max_wrong:
        print(f"\n💀 You lost! The word was: {word}")
        return True
    return False

def play():
    global word, guessed, wrong, hints
    word = random.choice(words)
    guessed = []
    wrong = 0
    hints = 2
    
    print("=" * 50)
    print("Welcome to Hangman Game!")
    print("=" * 50)
    print("Guess the word one letter at a time.")
    print("Type 'hint' to get a clue question (you have 2 hints).")
    print("=" * 50)
    
    update_display()
    
    while True:
        if check_win_loss():
            break
        guess_letter()

if __name__ == "__main__":
    play()

import random
import tkinter as tk
from tkinter import messagebox, ttk
import math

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

def animate_label(label, new_text, color="#00FF00"):
    """Animate label text change with retro effect"""
    label.config(fg=color)
    label.config(text=new_text)

def typewriter_effect(label, text, color="#00FF00", delay=50):
    """Typewriter animation effect"""
    def type_char(index=0):
        if index < len(text):
            label.config(text=text[:index+1], fg=color)
            root.after(delay, lambda: type_char(index+1))
    type_char(0)

def animate_letter_reveal(letter_index, letter, color="#00FF00"):
    """Animate individual letter reveal with glow effect"""
    display = " ".join([l if l in guessed else "_" for l in word])
    word_label.config(text=display)
    
    # Create glow effect
    colors = [color, "#00FFFF", color, "#00FF00"]
    for i, glow_color in enumerate(colors):
        root.after(i * 100, lambda c=glow_color: word_label.config(fg=c))

def pulse_animation(widget, original_color, pulse_color, duration=500):
    """Pulse animation effect"""
    def pulse(step=0):
        if step < 3:
            current_color = pulse_color if step % 2 == 0 else original_color
            widget.config(fg=current_color)
            root.after(duration // 6, lambda: pulse(step + 1))
        else:
            widget.config(fg=original_color)
    pulse()

def glow_effect(widget, color, intensity=3):
    """Create glowing effect"""
    def glow(step=0):
        alpha = 0.5 + 0.5 * math.sin(step * 0.1)
        # Simulate glow with color variation
        if step % 2 == 0:
            widget.config(fg=color)
        else:
            # Slightly brighter variant
            r = int(color[1:3], 16)
            g = int(color[3:5], 16)
            b = int(color[5:7], 16)
            r = min(255, r + 30)
            g = min(255, g + 30)
            b = min(255, b + 30)
            bright_color = f"#{r:02X}{g:02X}{b:02X}"
            widget.config(fg=bright_color)
        root.after(200, lambda: glow(step + 1))
    glow()

def shake_animation(widget, intensity=5, duration=300):
    """Shake animation for errors"""
    original_x = widget.winfo_x()
    original_y = widget.winfo_y()
    steps = 6
    for i in range(steps):
        offset_x = intensity * math.sin(i * math.pi / steps) * (1 if i % 2 == 0 else -1)
        offset_y = intensity * math.cos(i * math.pi / steps) * (1 if i % 2 == 0 else -1)
        root.after(i * (duration // steps), 
                  lambda x=offset_x, y=offset_y: widget.place(x=original_x + x, y=original_y + y))
    root.after(duration, lambda: widget.place(x=original_x, y=original_y))

def fade_in(widget, duration=500):
    """Fade in animation"""
    steps = 10
    for i in range(steps):
        alpha = i / steps
        root.after(i * (duration // steps), lambda a=alpha: widget.config(bg=f"#{int(0 * (1-a)):02X}{int(17 * (1-a)):02X}{int(0 * (1-a)):02X}"))

def slide_in(widget, start_x, end_x, duration=300):
    """Slide in animation"""
    steps = 20
    for i in range(steps + 1):
        x = start_x + (end_x - start_x) * (i / steps)
        root.after(i * (duration // steps), lambda pos=x: widget.place(x=pos))
    
def update_display(animate=True):
    display = " ".join([l if l in guessed else "_" for l in word])
    
    if animate and len([l for l in guessed if l in word]) > 0:
        # Smooth reveal animation for newly guessed letters
        word_label.config(text=display, fg="#00FF00")
        # Pulse effect when letters are revealed
        colors = ["#00FF00", "#00FFFF", "#00FF00"]
        for i, color in enumerate(colors):
            root.after(i * 100, lambda c=color: word_label.config(fg=c))
    else:
        word_label.config(text=display, fg="#00FF00")
    
    # Update tries with animated color coding
    tries_left = max_wrong - wrong
    if tries_left <= 3:
        tries_color = "#FF0000"  # Bright red
        pulse_animation(tries_label, "#FF0000", "#FF6666")
    elif tries_left <= 6:
        tries_color = "#FFAA00"  # Amber/Orange
    else:
        tries_color = "#00FF00"  # Bright green
    
    tries_label.config(text=f">>> TRIES: {tries_left}", fg=tries_color)
    
    # Update hints with animated style
    hint_color = "#00FFFF" if hints > 0 else "#888888"  # Cyan or gray
    if hints > 0:
        pulse_animation(hint_label, "#00FFFF", "#66FFFF")
    hint_label.config(text=f">>> HINTS: {hints}", fg=hint_color)
    
    # Update wrong guesses display with animation
    wrong_letters = [l for l in guessed if l not in word]
    if wrong_letters:
        wrong_display = f">>> WRONG: {', '.join(wrong_letters)}"
        wrong_label.config(text=wrong_display, fg="#FF0000")
        # Pulse animation for wrong guesses
        pulse_animation(wrong_label, "#FF0000", "#FF6666")
    else:
        wrong_label.config(text="", fg="#FF0000")
    
    # Animate progress bar
    progress = (max_wrong - wrong) / max_wrong * 100
    animate_progress_bar(progress)

def animate_progress_bar(target_value, current_value=None, step=0):
    """Animate progress bar smoothly"""
    if current_value is None:
        current_value = progress_bar['value']
    
    if abs(current_value - target_value) > 0.5:
        if current_value < target_value:
            current_value += 2
        else:
            current_value -= 2
        progress_bar['value'] = current_value
        root.after(10, lambda: animate_progress_bar(target_value, current_value, step + 1))
    else:
        progress_bar['value'] = target_value

def flash_feedback(message, color, duration=1500):
    """Show animated feedback message with retro style and effects"""
    feedback_label.config(text=f">>> {message}", fg=color)
    feedback_label.pack(pady=5)
    
    # Fade in animation
    pulse_animation(feedback_label, color, "#FFFFFF", duration=300)
    
    # Fade out and remove
    def fade_out(step=0):
        if step < 5:
            alpha = 1 - (step / 5)
            r = int(color[1:3], 16)
            g = int(color[3:5], 16)
            b = int(color[5:7], 16)
            fade_color = f"#{int(r * alpha):02X}{int(g * alpha):02X}{int(b * alpha):02X}"
            feedback_label.config(fg=fade_color)
            root.after(100, lambda: fade_out(step + 1))
        else:
            feedback_label.config(text="")
    root.after(duration - 500, fade_out)

def guess_letter():
    global wrong, hints
    letter = entry.get().lower().strip()
    entry.delete(0, tk.END)

    if letter == "hint":
        if hints > 0:
            if word in word_hints:
                available_hints = word_hints[word]
                hint_index = 2 - hints  # Use different hint each time
                if hint_index < len(available_hints):
                    hint_text = available_hints[hint_index]
                else:
                    hint_text = available_hints[-1]  # Use last hint if more requests
                hints -= 1
                update_display()
                # Show hint in retro styled messagebox
                hint_window = tk.Toplevel(root)
                hint_window.title(">>> HINT <<<")
                hint_window.geometry("550x180")
                hint_window.configure(bg="#000000")
                hint_window.transient(root)
                hint_window.grab_set()
                
                hint_frame = tk.Frame(hint_window, bg="#000000", padx=20, pady=20)
                hint_frame.pack(fill=tk.BOTH, expand=True)
                
                hint_title = tk.Label(
                    hint_frame,
                    text=">>> HINT ACTIVATED <<<",
                    font=("Courier", 14, "bold"),
                    bg="#000000",
                    fg="#00FFFF"
                )
                hint_title.pack(pady=5)
                
                hint_text_label = tk.Label(
                    hint_frame, 
                    text=hint_text, 
                    font=("Courier", 11),
                    bg="#000000",
                    fg="#00FF00",
                    wraplength=500,
                    justify=tk.LEFT
                )
                hint_text_label.pack(pady=10)
                
                close_btn = tk.Button(
                    hint_frame,
                    text=">>> CONTINUE <<<",
                    command=hint_window.destroy,
                    font=("Courier", 12, "bold"),
                    bg="#001100",
                    fg="#8B0000",
                    activebackground="#002200",
                    activeforeground="#8B0000",
                    relief=tk.SOLID,
                    bd=3,
                    highlightbackground="#00FF00",
                    highlightthickness=2,
                    padx=20,
                    pady=8,
                    cursor="hand2"
                )
                close_btn.pack(pady=5)
            else:
                flash_feedback("NO HINTS AVAILABLE!", "#FF0000")
        else:
            flash_feedback("NO HINTS LEFT!", "#FF0000")
        return

    if len(letter) != 1 or not letter.isalpha():
        flash_feedback("ERROR: Enter a single letter!", "#FF0000")
        return

    if letter in guessed:
        flash_feedback("ERROR: Already guessed!", "#FF0000")
        return

    guessed.append(letter)

    if letter not in word:
        wrong += 1
        flash_feedback(f"'{letter.upper()}' NOT FOUND!", "#FF0000")
        # Advanced animations for wrong guess
        animate_button_shake(guess_button)
        # Flash entry field border
        original_color = entry.cget("highlightbackground")
        flash_colors = ["#FF0000", original_color, "#FF0000", original_color]
        for i, color in enumerate(flash_colors):
            root.after(i * 100, lambda c=color: entry.config(highlightbackground=c))
        # Pulse the wrong label
        pulse_animation(wrong_label, "#FF0000", "#FF6666", duration=400)
    else:
        flash_feedback(f"'{letter.upper()}' FOUND!", "#00FF00")
        # Advanced animations for correct guess
        animate_correct_guess()
        # Animate letter reveal
        letter_positions = [i for i, char in enumerate(word) if char == letter]
        for pos in letter_positions:
            animate_letter_reveal(pos, letter)
        # Celebrate animation
        celebrate_correct_guess()

    update_display(animate=True)
    check_win_loss()

def animate_button_shake(button):
    """Retro flash animation for wrong guess"""
    original_fg = button.cget("fg")
    colors = ["#FF0000", original_fg, "#FF0000", original_fg]
    for i, color in enumerate(colors):
        root.after(i * 100, lambda c=color: button.config(fg=c, highlightbackground=c))

def celebrate_correct_guess():
    """Celebration animation for correct guess"""
    # Create particle-like effect with multiple color flashes
    colors_sequence = ["#00FF00", "#00FFFF", "#00FF00", "#FFFF00", "#00FF00"]
    for i, color in enumerate(colors_sequence):
        root.after(i * 80, lambda c=color: word_label.config(fg=c))
    
    # Scale animation
    original_font = word_label.cget("font")
    sizes = [36, 42, 38, 36]
    for i, size in enumerate(sizes):
        root.after(i * 60, lambda s=size: word_label.config(font=("Courier", s, "bold")))
    root.after(240, lambda: word_label.config(font=original_font))

def animate_correct_guess():
    """Retro pulse animation for correct guess"""
    original_font = word_label.cget("font")
    sizes = [36, 42, 38, 36]
    colors = ["#00FF00", "#00FFFF", "#FFFF00", "#00FF00"]
    for i, (size, color) in enumerate(zip(sizes, colors)):
        root.after(i * 80, lambda s=size, c=color: word_label.config(font=("Courier", s, "bold"), fg=c))
    root.after(320, lambda: word_label.config(font=original_font, fg="#00FF00"))

def check_win_loss():
    if "_" not in [l if l in guessed else "_" for l in word]:
        show_win_screen()
    elif wrong >= max_wrong:
        show_lose_screen()

def show_win_screen():
    """Retro win screen with animations"""
    win_window = tk.Toplevel(root)
    win_window.title(">>> VICTORY <<<")
    win_window.geometry("500x300")
    win_window.configure(bg="#000000")
    win_window.transient(root)
    win_window.grab_set()
    
    win_frame = tk.Frame(win_window, bg="#000000", padx=30, pady=30)
    win_frame.pack(fill=tk.BOTH, expand=True)
    
    win_label = tk.Label(
        win_frame,
        text=">>> VICTORY ACHIEVED <<<",
        font=("Courier", 20, "bold"),
        bg="#000000",
        fg="#00FF00"
    )
    win_label.pack(pady=15)
    
    # Animate victory text
    def animate_victory():
        colors = ["#00FF00", "#00FFFF", "#FFFF00", "#00FF00"]
        sizes = [20, 22, 20]
        for i, (color, size) in enumerate(zip(colors * 2, sizes * 2)):
            root.after(i * 150, lambda c=color, s=size: win_label.config(fg=c, font=("Courier", s, "bold")))
    animate_victory()
    
    word_label_win = tk.Label(
        win_frame,
        text=f">>> WORD: {word.upper()} <<<",
        font=("Courier", 16, "bold"),
        bg="#000000",
        fg="#00FFFF"
    )
    word_label_win.pack(pady=15)
    
    message_label = tk.Label(
        win_frame,
        text=">>> MISSION COMPLETE <<<",
        font=("Courier", 14),
        bg="#000000",
        fg="#00FF00"
    )
    message_label.pack(pady=10)
    
    close_btn = tk.Button(
        win_frame,
        text=">>> EXIT <<<",
        command=lambda: [win_window.destroy(), root.destroy()],
        font=("Courier", 13, "bold"),
        bg="#001100",
        fg="#8B0000",
        activebackground="#002200",
        activeforeground="#8B0000",
        relief=tk.SOLID,
        bd=3,
        highlightbackground="#00FF00",
        highlightthickness=2,
        padx=30,
        pady=12,
        cursor="hand2"
    )
    close_btn.pack(pady=20)

def show_lose_screen():
    """Retro lose screen with animations"""
    lose_window = tk.Toplevel(root)
    lose_window.title(">>> GAME OVER <<<")
    lose_window.geometry("500x300")
    lose_window.configure(bg="#000000")
    lose_window.transient(root)
    lose_window.grab_set()
    
    lose_frame = tk.Frame(lose_window, bg="#000000", padx=30, pady=30)
    lose_frame.pack(fill=tk.BOTH, expand=True)
    
    lose_label = tk.Label(
        lose_frame,
        text=">>> GAME OVER <<<",
        font=("Courier", 20, "bold"),
        bg="#000000",
        fg="#FF0000"
    )
    lose_label.pack(pady=15)
    
    # Animate game over text
    def animate_game_over():
        colors = ["#FF0000", "#FF6666", "#FF0000", "#FFAA00", "#FF0000"]
        sizes = [20, 22, 20]
        for i, (color, size) in enumerate(zip(colors * 2, sizes * 2)):
            root.after(i * 150, lambda c=color, s=size: lose_label.config(fg=c, font=("Courier", s, "bold")))
    animate_game_over()
    
    word_label_lose = tk.Label(
        lose_frame,
        text=f">>> WORD: {word.upper()} <<<",
        font=("Courier", 16, "bold"),
        bg="#000000",
        fg="#FFAA00"
    )
    word_label_lose.pack(pady=15)
    
    message_label = tk.Label(
        lose_frame,
        text=">>> TRY AGAIN <<<",
        font=("Courier", 14),
        bg="#000000",
        fg="#FF0000"
    )
    message_label.pack(pady=10)
    
    close_btn = tk.Button(
        lose_frame,
        text=">>> EXIT <<<",
        command=lambda: [lose_window.destroy(), root.destroy()],
        font=("Courier", 13, "bold"),
        bg="#110000",
        fg="#8B0000",
        activebackground="#220000",
        activeforeground="#8B0000",
        relief=tk.SOLID,
        bd=3,
        highlightbackground="#FF0000",
        highlightthickness=2,
        padx=30,
        pady=12,
        cursor="hand2"
    )
    close_btn.pack(pady=20)

# Create main window with retro style
root = tk.Tk()
root.title(">>> HANGMAN GAME <<<")
root.geometry("650x600")
root.configure(bg="#000000")
root.resizable(False, False)

# Center the window
root.update_idletasks()
x = (root.winfo_screenwidth() // 2) - (650 // 2)
y = (root.winfo_screenheight() // 2) - (600 // 2)
root.geometry(f"650x600+{x}+{y}")

# Main container frame with retro border
main_frame = tk.Frame(root, bg="#000000", padx=20, pady=20)
main_frame.pack(fill=tk.BOTH, expand=True)

# Retro border effect
border_frame = tk.Frame(main_frame, bg="#00FF00", height=2)
border_frame.pack(fill=tk.X, pady=(0, 10))

# Title with animated retro style
title_label = tk.Label(
    main_frame,
    text=">>> HANGMAN GAME <<<",
    font=("Courier", 24, "bold"),
    bg="#000000",
    fg="#00FF00"
)
title_label.pack(pady=(10, 20))

# Animate title on startup
def animate_title():
    """Animate title with glow effect"""
    colors = ["#00FF00", "#00FFFF", "#00FF00", "#FFFF00", "#00FF00"]
    def animate(step=0):
        color = colors[step % len(colors)]
        title_label.config(fg=color)
        root.after(500, lambda: animate(step + 1))
    animate()

# Start title animation
root.after(100, animate_title)

# Word display frame with animated glowing border
word_frame = tk.Frame(main_frame, bg="#001100", relief=tk.SOLID, bd=2, highlightbackground="#00FF00", highlightthickness=2)
word_frame.pack(pady=20, padx=20, fill=tk.X)

word_label = tk.Label(
    word_frame,
    text="",
    font=("Courier", 36, "bold"),
    bg="#001100",
    fg="#00FF00",
    pady=25
)
word_label.pack()

# Animate word frame border glow
def animate_word_frame_glow():
    """Animate word frame border with pulsing glow"""
    colors = ["#00FF00", "#00FFFF", "#00FF00", "#66FF66", "#00FF00"]
    def animate(step=0):
        color = colors[step % len(colors)]
        word_frame.config(highlightbackground=color)
        root.after(800, lambda: animate(step + 1))
    animate()

root.after(200, animate_word_frame_glow)

# Stats frame
stats_frame = tk.Frame(main_frame, bg="#000000")
stats_frame.pack(pady=15)

tries_label = tk.Label(
    stats_frame,
    text=f">>> TRIES: {max_wrong}",
    font=("Courier", 14, "bold"),
    bg="#000000",
    fg="#00FF00"
)
tries_label.pack(side=tk.LEFT, padx=25)

hint_label = tk.Label(
    stats_frame,
    text=f">>> HINTS: {hints}",
    font=("Courier", 14, "bold"),
    bg="#000000",
    fg="#00FFFF"
)
hint_label.pack(side=tk.LEFT, padx=25)

# Wrong guesses label
wrong_label = tk.Label(
    main_frame,
    text="",
    font=("Courier", 12, "bold"),
    bg="#000000",
    fg="#FF0000"
)
wrong_label.pack(pady=8)

# Progress bar with retro style
progress_frame = tk.Frame(main_frame, bg="#000000")
progress_frame.pack(pady=15, fill=tk.X, padx=20)

progress_label = tk.Label(
    progress_frame,
    text=">>> PROGRESS <<<",
    font=("Courier", 10, "bold"),
    bg="#000000",
    fg="#888888"
)
progress_label.pack(anchor=tk.W)

# Custom retro progress bar
progress_bar = ttk.Progressbar(
    progress_frame,
    length=550,
    mode='determinate',
    maximum=100,
    value=100
)
progress_bar.pack(pady=5, fill=tk.X)
# Style the progress bar
style = ttk.Style()
style.theme_use('default')
style.configure("TProgressbar", background="#00FF00", troughcolor="#001100", borderwidth=0)

# Input frame
input_frame = tk.Frame(main_frame, bg="#000000")
input_frame.pack(pady=20)

entry_label = tk.Label(
    input_frame,
    text=">>> ENTER LETTER <<<",
    font=("Courier", 12, "bold"),
    bg="#000000",
    fg="#00FFFF"
)
entry_label.pack()

entry = tk.Entry(
    input_frame,
    font=("Courier", 20, "bold"),
    width=18,
    justify=tk.CENTER,
    relief=tk.SOLID,
    bd=3,
    bg="#001100",
    fg="#00FF00",
    insertbackground="#00FF00",
    highlightbackground="#00FF00",
    highlightthickness=2
)
entry.pack(pady=12)
entry.focus()

# Animate entry field focus
def animate_entry_focus():
    """Animate entry field border on focus"""
    colors = ["#00FF00", "#00FFFF", "#00FF00"]
    def animate(step=0):
        if entry.focus_get() == entry:
            color = colors[step % len(colors)]
            entry.config(highlightbackground=color)
            root.after(600, lambda: animate(step + 1))
        else:
            entry.config(highlightbackground="#00FF00")
    entry.bind("<FocusIn>", lambda e: animate())
    entry.bind("<FocusOut>", lambda e: entry.config(highlightbackground="#00FF00"))
    animate()

root.after(300, animate_entry_focus)

# Buttons frame
buttons_frame = tk.Frame(main_frame, bg="#000000")
buttons_frame.pack(pady=15)

guess_button = tk.Button(
    buttons_frame,
    text=">>> GUESS <<<",
    command=guess_letter,
    font=("Courier", 13, "bold"),
    bg="#001100",
    fg="#8B0000",
    activebackground="#002200",
    activeforeground="#8B0000",
    relief=tk.SOLID,
    bd=3,
    highlightbackground="#00FF00",
    highlightthickness=2,
    padx=25,
    pady=10,
    cursor="hand2",
    compound="center"
)
guess_button.pack(side=tk.LEFT, padx=15)

# Add hover effects to guess button
def on_guess_enter(e):
    guess_button.config(bg="#002200", highlightbackground="#00FFFF")
def on_guess_leave(e):
    guess_button.config(bg="#001100", highlightbackground="#00FF00")
guess_button.bind("<Enter>", on_guess_enter)
guess_button.bind("<Leave>", on_guess_leave)

hint_button = tk.Button(
    buttons_frame,
    text=">>> HINT <<<",
    command=lambda: [entry.delete(0, tk.END), entry.insert(0, "hint"), guess_letter()],
    font=("Courier", 13, "bold"),
    bg="#001111",
    fg="#8B0000",
    activebackground="#002222",
    activeforeground="#8B0000",
    relief=tk.SOLID,
    bd=3,
    highlightbackground="#00FFFF",
    highlightthickness=2,
    padx=25,
    pady=10,
    cursor="hand2",
    compound="center"
)
hint_button.pack(side=tk.LEFT, padx=15)

# Add hover effects to hint button
def on_hint_enter(e):
    hint_button.config(bg="#002222", highlightbackground="#00FF00")
def on_hint_leave(e):
    hint_button.config(bg="#001111", highlightbackground="#00FFFF")
hint_button.bind("<Enter>", on_hint_enter)
hint_button.bind("<Leave>", on_hint_leave)

# Feedback label
feedback_label = tk.Label(
    main_frame,
    text="",
    font=("Courier", 12, "bold"),
    bg="#000000",
    fg="#00FF00"
)
feedback_label.pack(pady=8)

# Instructions with retro style
instructions_label = tk.Label(
    main_frame,
    text=">>> TYPE 'hint' FOR CLUE <<<",
    font=("Courier", 9, "bold"),
    bg="#000000",
    fg="#888888"
)
instructions_label.pack(pady=10)

# Bottom border
border_frame2 = tk.Frame(main_frame, bg="#00FF00", height=2)
border_frame2.pack(fill=tk.X, pady=(10, 0))

# Bind Enter key
entry.bind("<Return>", lambda e: guess_letter())

# Initialize display
update_display()

# Start main loop
root.mainloop()
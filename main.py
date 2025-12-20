import customtkinter as ctk
import time
from threading import Thread

ctk.set_appearance_mode("Dark")
ctk.set_default_color_theme("dark-blue")

COLORS = {
    "bg": "#0d0d0d",
    "card_bg": "#1a1a1a",
    "cyan": "#00f2ff",
    "back_btn": "#ff3333",
    "text": "#e0e0e0",
    "success": "#00ff66"
}

class MindCipherApp(ctk.CTk):
    def __init__(self):
        super().__init__()

        self.title("MindCipher - CRT Visualizer")
        self.geometry("1000x700")
        self.configure(fg_color=COLORS["bg"])
        self.resizable(False, False)
        
        self.remainders = {} 
        
        self.show_intro()

    def clear_screen(self):
        for widget in self.winfo_children():
            widget.destroy()

    def show_intro(self):
        self.clear_screen()
        
        frame = ctk.CTkFrame(self, fg_color="transparent")
        frame.place(relx=0.5, rely=0.5, anchor="center")

        ctk.CTkLabel(frame, text="MIND CIPHER", font=("Impact", 80), text_color=COLORS["cyan"]).pack()
        ctk.CTkLabel(frame, text="CRT ALGORITHM VISUALIZER", font=("Courier New", 20, "bold"), text_color="white").pack(pady=(0, 40))
        
        ctk.CTkLabel(frame, text="Think of a number between 0 and 100.\nI will reveal it using math.", 
                     font=("Arial", 18), text_color="gray").pack(pady=20)

        btn_start = ctk.CTkButton(frame, text="START", command=self.start_sequence,
                                  width=250, height=70, corner_radius=35,
                                  fg_color="#1a1a1a", hover_color="#333",
                                  border_width=2, border_color=COLORS["cyan"],
                                  font=("Arial", 20, "bold"), text_color=COLORS["cyan"])
        btn_start.pack(pady=20)

    def start_sequence(self):
        self.remainders = {} 
        self.step_manager(divisor=3)

    def step_manager(self, divisor):
        color = COLORS["cyan"]
        max_num = 105
        
        if divisor == 3:
            prev_step = self.show_intro
            next_func = lambda r: (self.save_rem(3, r), self.step_manager(5))
            step_title = "PHASE 1/3 (Mod 3)"
            
        elif divisor == 5:
            prev_step = lambda: self.step_manager(3)
            next_func = lambda r: (self.save_rem(5, r), self.step_manager(7))
            step_title = "PHASE 2/3 (Mod 5)"
            
        elif divisor == 7:
            prev_step = lambda: self.step_manager(5)
            next_func = lambda r: (self.save_rem(7, r), self.calculate_result())
            step_title = "PHASE 3/3 (Mod 7)"

        self.create_selection_screen(divisor, max_num, next_func, prev_step, color, step_title)

    def save_rem(self, divisor, value):
        self.remainders[divisor] = value

    def create_selection_screen(self, divisor, max_num, next_func, prev_step, color, title):
        self.clear_screen()

        top_bar = ctk.CTkFrame(self, fg_color="transparent")
        top_bar.pack(fill="x", padx=20, pady=10)

        ctk.CTkButton(top_bar, text="< BACK", command=prev_step,
                      width=80, height=30, fg_color="#333", hover_color="#555",
                      text_color="white", font=("Arial", 12)).pack(side="left")

        ctk.CTkLabel(top_bar, text=title, font=("Arial", 24, "bold"), text_color=color).pack(side="left", padx=20)

        info = ctk.CTkLabel(self, text=f"Which group contains your number?", 
                            font=("Arial", 16), text_color="gray")
        info.pack(pady=(0, 10))

        scroll = ctk.CTkScrollableFrame(self, fg_color="transparent", width=900, height=500)
        scroll.pack(fill="both", expand=True, padx=20, pady=10)

        columns = 3 if divisor <= 3 else 2
        
        for r in range(divisor):
            numbers = [n for n in range(max_num) if n % divisor == r]
            
            card = ctk.CTkFrame(scroll, fg_color=COLORS["card_bg"], corner_radius=15, 
                                border_width=1, border_color="#333")
            card.grid(row=r//columns, column=r%columns, padx=10, pady=10, sticky="nsew")
            
            ctk.CTkLabel(card, text=f"GROUP {r+1}", font=("Impact", 20), text_color=color).pack(pady=10)

            nums_frame = ctk.CTkFrame(card, fg_color="transparent")
            nums_frame.pack(padx=10, pady=5)
            
            row_str = ""
            for i, num in enumerate(numbers):
                row_str += f"{num:<4}"
                if (i + 1) % 5 == 0: row_str += "\n"
            
            ctk.CTkLabel(nums_frame, text=row_str, 
                         font=("Consolas", 16), text_color="#ccc", justify="left").pack()

            ctk.CTkButton(card, text="HERE", 
                          command=lambda rem=r: next_func(rem),
                          fg_color="transparent", border_width=2, border_color=color,
                          hover_color=color, text_color=color, 
                          font=("Arial", 14, "bold"), height=40).pack(pady=15, padx=20, fill="x")

        for i in range(columns):
            scroll.grid_columnconfigure(i, weight=1)

    def calculate_result(self):
        self.show_loading()
        Thread(target=self.process_math).start()

    def process_math(self):
        time.sleep(2.0) 
        
        r3 = self.remainders[3]
        r5 = self.remainders[5]
        r7 = self.remainders[7]
        
        calc = (70 * r3) + (21 * r5) + (15 * r7)
        final_num = calc % 105
        
        self.after(0, lambda: self.show_final_result(final_num))

    def show_loading(self):
        self.clear_screen()
        ctk.CTkLabel(self, text="ANALYZING...", font=("Courier New", 24), text_color=COLORS["cyan"]).place(relx=0.5, rely=0.45, anchor="center")
        progress = ctk.CTkProgressBar(self, width=400, height=15, progress_color=COLORS["cyan"])
        progress.place(relx=0.5, rely=0.55, anchor="center")
        progress.start()

    def show_final_result(self, number):
        self.clear_screen()
        
        ctk.CTkLabel(self, text="YOUR NUMBER IS:", font=("Arial", 20), text_color="gray").pack(pady=(150, 20))
        
        ctk.CTkLabel(self, text=str(number), font=("Impact", 180), text_color=COLORS["success"]).pack()

        ctk.CTkButton(self, text="TRY AGAIN", command=self.show_intro,
                      fg_color="#333", hover_color="#555", width=200, height=50).pack(pady=60)

if __name__ == "__main__":
    app = MindCipherApp()
    app.mainloop()
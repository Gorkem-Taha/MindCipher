import random
import customtkinter as ctk

ctk.set_appearance_mode("Dark")
ctk.set_default_color_theme("dark-blue")

COLORS = {
    "bg": "#090b10",
    "card_bg": "#111622",
    "card_border": "#1f2937",
    "cyan": "#22d3ee",
    "cyan_hover": "#0891b2",
    "text": "#f1f5f9",
    "muted": "#94a3b8",
    "success": "#10b981",
    "btn_dark": "#1e293b",
    "btn_dark_hover": "#334155",
}

DIVISORS = (3, 5, 7)
MAX_NUM = 105  # 3 * 5 * 7 => valid numbers: 0..104


class MindCipherApp(ctk.CTk):
    def __init__(self) -> None:
        super().__init__()

        self.title("MindCipher — Chinese Remainder Theorem")
        self.geometry("1020x720")
        self.minsize(920, 660)
        self.configure(fg_color=COLORS["bg"])

        self.remainders: dict[int, int] = {}
        self.shuffle_cards = ctk.BooleanVar(value=True)
        self._pending_after_id: str | None = None
        self._active_progress: ctk.CTkProgressBar | None = None

        self.show_intro()

    def clear_screen(self) -> None:
        if self._pending_after_id is not None:
            try:
                self.after_cancel(self._pending_after_id)
            except Exception:
                pass
            self._pending_after_id = None

        if self._active_progress is not None:
            try:
                self._active_progress.stop()
            except Exception:
                pass
            self._active_progress = None

        for widget in self.winfo_children():
            widget.destroy()

    def show_intro(self) -> None:
        self.clear_screen()
        self.remainders.clear()

        frame = ctk.CTkFrame(self, fg_color="transparent")
        frame.place(relx=0.5, rely=0.5, anchor="center")

        ctk.CTkLabel(
            frame,
            text="MIND CIPHER",
            font=ctk.CTkFont(size=64, weight="bold"),
            text_color=COLORS["cyan"],
        ).pack()

        ctk.CTkLabel(
            frame,
            text="CHINESE REMAINDER THEOREM",
            font=ctk.CTkFont(family="Courier New", size=16, weight="bold"),
            text_color=COLORS["muted"],
        ).pack(pady=(4, 32))

        ctk.CTkLabel(
            frame,
            text="Think of any integer between 0 and 104.\nKeep it in your head — I will reveal it in 3 steps.",
            font=ctk.CTkFont(size=18),
            text_color=COLORS["text"],
            justify="center",
        ).pack(pady=(0, 28))

        ctk.CTkButton(
            frame,
            text="I HAVE ONE  →",
            command=self.start_sequence,
            width=260,
            height=60,
            corner_radius=30,
            fg_color=COLORS["cyan"],
            hover_color=COLORS["cyan_hover"],
            text_color="#090b10",
            font=ctk.CTkFont(size=18, weight="bold"),
        ).pack(pady=(0, 24))

        ctk.CTkSwitch(
            frame,
            text="Shuffle cards (hide modular pattern)",
            variable=self.shuffle_cards,
            progress_color=COLORS["cyan"],
            text_color=COLORS["muted"],
            font=ctk.CTkFont(size=13),
        ).pack()

    def start_sequence(self) -> None:
        self.remainders.clear()
        self.show_step(step_index=0)

    def show_step(self, step_index: int) -> None:
        divisor = DIVISORS[step_index]
        # Clear any stale answers from this step onward when navigating back
        for d in DIVISORS[step_index:]:
            self.remainders.pop(d, None)

        prev_step = (
            self.show_intro
            if step_index == 0
            else lambda idx=step_index - 1: self.show_step(idx)
        )

        def on_select(rem: int) -> None:
            self.remainders[divisor] = rem
            if step_index + 1 < len(DIVISORS):
                self.show_step(step_index + 1)
            else:
                self.calculate_result()

        self.create_selection_screen(
            step_number=step_index + 1,
            total_steps=len(DIVISORS),
            divisor=divisor,
            on_select=on_select,
            prev_step=prev_step,
        )

    def create_selection_screen(
        self,
        step_number: int,
        total_steps: int,
        divisor: int,
        on_select,
        prev_step,
    ) -> None:
        self.clear_screen()

        top_bar = ctk.CTkFrame(self, fg_color="transparent")
        top_bar.pack(fill="x", padx=24, pady=(18, 8))

        ctk.CTkButton(
            top_bar,
            text="← Back",
            command=prev_step,
            width=90,
            height=34,
            corner_radius=8,
            fg_color=COLORS["btn_dark"],
            hover_color=COLORS["btn_dark_hover"],
            text_color=COLORS["text"],
            font=ctk.CTkFont(size=13, weight="bold"),
        ).pack(side="left")

        ctk.CTkLabel(
            top_bar,
            text=f"STEP {step_number} OF {total_steps}",
            font=ctk.CTkFont(family="Courier New", size=15, weight="bold"),
            text_color=COLORS["cyan"],
        ).pack(side="left", padx=20)

        ctk.CTkLabel(
            self,
            text="Which card contains your secret number?",
            font=ctk.CTkFont(size=20, weight="bold"),
            text_color=COLORS["text"],
        ).pack(pady=(4, 12))

        scroll = ctk.CTkScrollableFrame(self, fg_color="transparent")
        scroll.pack(fill="both", expand=True, padx=20, pady=(0, 16))

        columns = 3 if divisor <= 3 else 2
        should_shuffle = self.shuffle_cards.get()

        for r in range(divisor):
            numbers = [n for n in range(MAX_NUM) if n % divisor == r]
            if should_shuffle:
                random.shuffle(numbers)

            card = ctk.CTkFrame(
                scroll,
                fg_color=COLORS["card_bg"],
                corner_radius=16,
                border_width=1,
                border_color=COLORS["card_border"],
            )
            card.grid(
                row=r // columns,
                column=r % columns,
                padx=10,
                pady=10,
                sticky="nsew",
            )

            ctk.CTkLabel(
                card,
                text=f"CARD {r + 1}",
                font=ctk.CTkFont(size=18, weight="bold"),
                text_color=COLORS["cyan"],
            ).pack(pady=(14, 8))

            per_row = 6 if divisor <= 3 else 7
            lines = []
            for i in range(0, len(numbers), per_row):
                chunk = numbers[i : i + per_row]
                lines.append("  ".join(f"{num:>3}" for num in chunk))
            row_str = "\n".join(lines)

            ctk.CTkLabel(
                card,
                text=row_str,
                font=ctk.CTkFont(family="Courier New", size=14),
                text_color="#cbd5e1",
                justify="left",
            ).pack(padx=14, pady=6)

            ctk.CTkButton(
                card,
                text="MY NUMBER IS HERE",
                command=lambda rem=r: on_select(rem),
                fg_color=COLORS["btn_dark"],
                border_width=1,
                border_color=COLORS["cyan"],
                hover_color=COLORS["cyan_hover"],
                text_color=COLORS["text"],
                font=ctk.CTkFont(size=13, weight="bold"),
                height=40,
                corner_radius=10,
            ).pack(pady=(12, 16), padx=18, fill="x")

        for col in range(columns):
            scroll.grid_columnconfigure(col, weight=1)

    def calculate_result(self) -> None:
        self.clear_screen()

        box = ctk.CTkFrame(self, fg_color="transparent")
        box.place(relx=0.5, rely=0.5, anchor="center")

        ctk.CTkLabel(
            box,
            text="READING YOUR MIND...",
            font=ctk.CTkFont(family="Courier New", size=22, weight="bold"),
            text_color=COLORS["cyan"],
        ).pack(pady=(0, 20))

        progress = ctk.CTkProgressBar(
            box,
            width=360,
            height=12,
            mode="indeterminate",
            progress_color=COLORS["cyan"],
        )
        progress.pack()
        progress.start()
        self._active_progress = progress

        self._pending_after_id = self.after(1100, self._reveal_number)

    def _reveal_number(self) -> None:
        self._pending_after_id = None
        r3 = self.remainders[3]
        r5 = self.remainders[5]
        r7 = self.remainders[7]

        raw_sum = (70 * r3) + (21 * r5) + (15 * r7)
        final_num = raw_sum % MAX_NUM
        self.show_final_result(final_num, r3, r5, r7, raw_sum)

    def show_final_result(
        self,
        number: int,
        r3: int,
        r5: int,
        r7: int,
        raw_sum: int,
    ) -> None:
        self.clear_screen()

        container = ctk.CTkFrame(self, fg_color="transparent")
        container.place(relx=0.5, rely=0.5, anchor="center")

        ctk.CTkLabel(
            container,
            text="YOUR SECRET NUMBER IS",
            font=ctk.CTkFont(family="Courier New", size=16, weight="bold"),
            text_color=COLORS["muted"],
        ).pack(pady=(0, 8))

        ctk.CTkLabel(
            container,
            text=str(number),
            font=ctk.CTkFont(size=140, weight="bold"),
            text_color=COLORS["success"],
        ).pack(pady=(0, 12))

        formula_card = ctk.CTkFrame(
            container,
            fg_color=COLORS["card_bg"],
            corner_radius=12,
            border_width=1,
            border_color=COLORS["card_border"],
        )
        formula_card.pack(pady=(8, 28), padx=16)

        formula_text = (
            f"x ≡ {r3} (mod 3),  {r5} (mod 5),  {r7} (mod 7)\n"
            f"(70×{r3} + 21×{r5} + 15×{r7}) mod 105 = {raw_sum} mod 105 = {number}"
        )
        ctk.CTkLabel(
            formula_card,
            text=formula_text,
            font=ctk.CTkFont(family="Courier New", size=13),
            text_color=COLORS["muted"],
            justify="center",
        ).pack(padx=20, pady=12)

        ctk.CTkButton(
            container,
            text="PLAY AGAIN",
            command=self.show_intro,
            fg_color=COLORS["cyan"],
            hover_color=COLORS["cyan_hover"],
            text_color="#090b10",
            font=ctk.CTkFont(size=15, weight="bold"),
            width=200,
            height=48,
            corner_radius=24,
        ).pack()


if __name__ == "__main__":
    app = MindCipherApp()
    app.mainloop()

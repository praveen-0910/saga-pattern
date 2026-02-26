# Viral Hinglish Reel Script: System Design Masterclass (Saga Pattern)

**Duration:** ~50 - 60 Seconds
**Format:** 9:16 Vertical
**Style:** Presenter speaking directly to the camera (A-Roll) with an engaging, urgent "Interview Tip" hook, then cutting to the 3D Interactive Tool screen recording (B-Roll).

---

### [0:00 - 0:08] THE VIRAL HOOK (Presenter on Screen)
**Visual:** 
- *\[Camera on YOU\]* You are pointing at the camera or looking slightly intense. You can hold a notebook or coffee to look like you're studying or sharing a secret tip.
- *\[Sound Effect\]* Quick glitch or swoosh sound.
**Audio (Hinglish):** "Aajkal har badi company ke System Design interview mein ye ek question zaroor puchha jaa raha hai: Distributed Systems mein transactions kaise handle karoge? Aur iska ek hi solid answer hai: The SAGA Pattern!"
**Text on Screen (Big, Bold):** ASKED IN EVERY SYSTEM DESIGN INTERVIEW! 🚨

### [0:08 - 0:15] THE DILEMMA (Presenter on Screen + B-Roll overlay)
**Visual:** 
- *\[Camera still on YOU\]* 
- *\[Optional B-Roll Overlay\]* Quickly flash a Microservices icon setup.
**Audio (Hinglish):** "Monolith mein toh database ek hota hai, toh SQL Rollback asani se ho jata hai. Par jab hum microservices use karte hain, jahan har service ka apna alag database ho... tab asli problem shuru hoti hai! Dekho kaise."
**Text on Screen:** THE REAL PROBLEM: MULTIPLE DATABASES 🤯

### [0:15 - 0:25] THE DISASTER (Screen Recording begins)
**Visual:** 
- *\[Cut to Screen Recording of the Platform - Chapter 3/4\]* Show the green lasers hitting Order and Payment, but the RED laser hitting Inventory, followed by the screen shaking.
**Audio (Voiceover):** "Socho ek e-commerce app hai. Order ban gaya (✅), Payment bhi deduct ho gayi (✅)... par Inventory Out of Stock nikli! (❌) Ab network ke across SQL rollback toh hota nahi. User ke paise cut gaye aur backend stuck!"
**Text on Screen:** PAISE CUT GAYE, ORDER FAILED 😭

### [0:25 - 0:45] THE MAGIC SOLUTION + ORCHESTRATOR + COMPENSATING TRANSACTIONS (Screen Recording continues)
**Visual:** 
- *\[Screen Recording - Chapter 8: The Saga Rollback\]* Show the big Orchestrator brain. Then show the orange and red laser pulses shooting BACKWARD from the Orchestrator to undo the Payment and Order.
**Audio (Voiceover):** "Iska solution hai **Saga Pattern**! Hum ek Orchestrator 🧠 banate hain. Orchestrator kya hai? Jaise ek orchestra ka conductor musicians ko guide karta hai, waise hi ye sab microservices ko commands deta hai!
Agar inventory fail hoti hai, toh yeh Orchestrator turant 'Compensating Commands' ⏪ fire karta hai peeche ki taraf! Compensating commands matlab simply purane steps ko 'Undo' karne ka code. Jaise hi fail hua, automatically ek request jayegi payment refund karne ki, aur order cancel karne ki. Koi data inconsistency nahi!"
**Text on Screen:** THE ORCHESTRATOR 🧠 = SYSTEM CONDUCTOR 🎶
**Secondary Text:** COMPENSATING COMMANDS = CUSTOM "UNDO" CODE ⏪✨

### [0:45 - 1:00] THE CALL TO ACTION (Presenter on Screen)
**Visual:** 
- *\[Cut back to YOU on screen\]* You point sideways or down toward the caption/bio. 
- *\[B-roll\]* Small PiP (Picture-in-Picture) of the 3D tool playing in the corner.
**Audio (Hinglish):** "Interviewer ko impress karna hai toh ye flow samajhna hoga. Ye 3D interactive tool maine khud banaya hai is concept ko deeply master karne ke liye. Jao khud run karke isko visualize karo, Link in my bio!"
**Text on Screen:** MASTER THE SAGA PATTERN! TRY THIS 3D TOOL! (LINK IN BIO) 🔥

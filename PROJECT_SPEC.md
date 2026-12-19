# PROJECT: ANGLE SHOT
## Cozy Cartoon Mathematics Indie Game

## Current release — v1.0 Release Candidate · Final Endless Rules and Web Preparation

- **Campaign.** The 30 approved Phase 3.1 levels remain in five illustrated worlds. One star unlocks the next level. Clears, best score and best stars use stable level IDs; the map derives its total from best stars.
- **Endless.** Start with three lives and no timer. Each hit at any successful rating adds the existing accuracy score, restores three lives, and opens the next crystal. A miss or blocked shot costs one life, resets the streak, and leaves the submitted angle and board in place. Zero lives ends the run. There is no Retry or challenge restart in Endless; changing the angle does not restore lives. The results screen shows score, hits, best streak and mean angular error across hits, with Play Again and Main Menu.
- **Difficulty.** Hits 0–4 use familiar layouts and a horizontal reference. Hits 5–11 add tilted references and tighter targets. From 12 hits, the sequence revisits gates, reflex turns, combined obstacle layouts and full turns. Templates are varied within bounds. The existing shot resolver validates the center shot, a band of integer hits and meaningful walls. Generation tries at most eight variants per crystal and then uses a validated fallback.
- **Challenge integrity.** Both modes use the same aim, flight, collision and feedback. Failures show the submitted angle, the flight and the impact. The target angle, exact error, accuracy score and solution geometry appear only after a hit.
- **Save.** Versioned LocalStorage keeps campaign records and unlocks, Endless high score and best streak, and sound and reduced-motion settings. Invalid fields fall back to safe values. When the browser blocks storage, progress is held for the active page session. Reset Progress requires confirmation and keeps the two preferences. Active Endless runs are independent of saved records.
- **Builds.** `ANGLE_SHOT.html` is the offline build and `dist/index.html` is the production Web Build. The stage preview query works only on the Vite development server.

The design material below records the original roadmap and Phase 1 beam terminology.

---

ให้คุณทำหน้าที่เป็น Senior Game Developer, Game Designer, UI/UX Designer และ Mathematics Education Designer ร่วมกันพัฒนาเกม **ANGLE SHOT**

หากมีโปรเจกต์ ANGLE SHOT เดิมอยู่แล้ว ให้ตรวจสอบ Source Code และโครงสร้างโปรเจกต์ก่อนเริ่มงาน นำส่วนที่ยังใช้ประโยชน์ได้กลับมาใช้ ไม่จำเป็นต้อง Rewrite ทั้งหมด

เปลี่ยน Core Gameplay เดิมจากการลากยิงแบบ Angry Birds เป็นการประมาณขนาดของมุม กรอกตัวเลข และยิงลำแสงเป็นเส้นตรง

---

# 1. Project Vision

ANGLE SHOT เป็นเกมแนว **Cozy Cartoon Precision Puzzle × Arcade** ที่ใช้ความรู้เรื่องมุมเป็นกลไกหลักในการเล่น

เกมต้องมีความรู้สึกเหมือนเกม Indie ที่มีคุณภาพบน Steam หรือ Nintendo Switch ไม่ใช่เว็บไซต์แบบฝึกหัดคณิตศาสตร์ที่นำภาพเกมมาตกแต่ง

ผู้เล่นไม่จำเป็นต้องรู้สึกว่ากำลังเรียนคณิตศาสตร์ แต่จะได้พัฒนาความเข้าใจเรื่องมุมผ่านการเล่น การทดลอง และ Feedback

**Core Gameplay Loop**

Observe → Estimate → Input → Fire → Feedback → Progress

## Design Pillars

- Easy to learn, hard to master
- Mathematics as a game mechanic
- Beautiful cartoon visuals
- Cozy and playful atmosphere
- Simple but satisfying gameplay
- Short and replayable
- Mathematical accuracy
- Small scope, high polish

## Target Audience

- นักเรียนตั้งแต่ระดับประถมศึกษาปีที่ 4
- ผู้เล่นทั่วไปที่ชอบ Casual Puzzle Games
- ครูที่ต้องการใช้เกมประกอบการเรียนรู้เรื่องมุม

เกมนี้จะเป็นส่วนหนึ่งของ Mathematics Game Development Portfolio ของผู้พัฒนา จึงให้ความสำคัญกับคุณภาพและความสมบูรณ์มากกว่าจำนวนฟีเจอร์

---

# 2. Technical Requirements

- Vite
- TypeScript
- HTML5 Canvas 2D สำหรับ Gameplay
- HTML/CSS สำหรับ User Interface
- รองรับ Safari และ Chrome
- MacBook Air M1 เป็นอุปกรณ์หลักในการพัฒนาและทดสอบ
- รองรับ Mouse, Trackpad และ Keyboard
- ออกแบบให้รองรับ Touch และ iPad ได้ในอนาคต
- สามารถทำงานผ่าน Localhost
- สามารถ Static Deploy ได้
- LocalStorage สำหรับบันทึกความคืบหน้า
- ไม่ใช้ Backend
- ไม่ใช้ AI API
- ไม่ใช้ Physics Engine
- ไม่ใช้ 3D Engine
- ไม่เพิ่ม Dependency โดยไม่จำเป็น

แยกส่วน Game Logic, Mathematics, Rendering, UI, Level Data, Audio และ Save System อย่างเหมาะสม แต่ไม่สร้าง Architecture ที่ซับซ้อนเกินขนาดเกม

เป้าหมายด้านประสิทธิภาพคือการเล่นที่ลื่นไหลบน MacBook Air M1 โดยตั้งเป้า 60 FPS

---

# 3. Core Gameplay

แต่ละด่านประกอบด้วย:

- Emitter: ตัวละครหรือป้อมยิงพลังงาน
- Vertex: จุดยอดมุมและจุดกำเนิดลำแสง
- Reference Ray: รังสีอ้างอิง
- Target: เป้าหมาย
- Angle Input: ช่องกรอกขนาดของมุม
- FIRE Button
- Obstacles: สิ่งกีดขวางในบางด่าน

## Gameplay Flow

1. ผู้เล่นสังเกตตำแหน่งตัวละคร รังสีอ้างอิง และเป้าหมาย
2. ประมาณขนาดของมุมที่ต้องใช้
3. กรอกตัวเลขเป็นองศา
4. กด FIRE หรือ Enter
5. ตัวละครหมุนอุปกรณ์ยิงไปยังมุมที่กำหนด
6. เกิด Charge Animation สั้น ๆ
7. ยิงลำแสงพลังงานเป็นเส้นตรง
8. ตรวจสอบการชน
9. แสดงผลการยิงและความคลาดเคลื่อน
10. ผู้เล่นลองใหม่หรือไปด่านถัดไป

## Core Rules

- ลำแสงเคลื่อนที่เป็นเส้นตรง
- ไม่มีแรงโน้มถ่วง
- ไม่มีระบบแรงยิง
- ไม่มีการลากเพื่อเล็ง
- ไม่มี Projectile Physics
- ไม่มีความคลาดเคลื่อนจากการสุ่ม
- ไม่แสดงเส้นวิถีล่วงหน้าในโหมดปกติ
- ไม่หมุนอุปกรณ์ยิงตามตัวเลขขณะกำลังกรอก
- ไม่เปิดเผยคำตอบก่อนยิง
- การกรอกมุมเดิมในสถานการณ์เดิมต้องให้ผลเหมือนเดิม
- ผู้เล่นต้องใช้ความรู้เรื่องมุมในการเล่นจริง

---

# 4. Mathematical Accuracy

ความถูกต้องทางคณิตศาสตร์เป็นข้อกำหนดสำคัญที่สุดข้อหนึ่งของเกม

ระบบต้องรองรับ:

- Zero Angle
- Acute Angle
- Right Angle
- Obtuse Angle
- Straight Angle
- Reflex Angle
- Full Rotation

## Angle Measurement

- วัดขนาดของมุมจากรังสีอ้างอิง
- รังสีอ้างอิงไม่จำเป็นต้องเป็นแนวนอน
- ใช้ทวนเข็มนาฬิกาเป็นทิศทางการวัดเริ่มต้น
- แสดงทิศทางการวัดให้ผู้เล่นเข้าใจอย่างชัดเจน
- ด่านพื้นฐานรองรับ 0–180°
- ด่านขั้นสูงรองรับ 0–360°
- 0° และ 360° ให้ทิศทางการยิงเดียวกัน แต่สามารถอธิบายความแตกต่างระหว่างมุมศูนย์และการหมุนครบหนึ่งรอบได้

## Mathematical Implementation

- ใช้ Trigonometry ในการคำนวณทิศทางของลำแสง
- จัดการ Canvas Coordinate System อย่างถูกต้อง
- ใช้ Ray–Circle Intersection สำหรับเป้าหมายวงกลม
- ใช้ Ray–Rectangle Intersection หรือการตรวจชนที่เหมาะสมกับสิ่งกีดขวาง
- ตรวจสอบวัตถุที่ลำแสงชนตามลำดับระยะทาง
- ไม่ให้ลำแสงยิงทะลุสิ่งกีดขวาง
- คำนวณ Angular Error อย่างถูกต้อง
- ใช้ Circular Angle Distance ในด่านที่รองรับการหมุนครบหนึ่งรอบ
- รองรับการกรอกตัวเลขทศนิยม
- ปฏิเสธ Input ที่ไม่ถูกต้องอย่างเหมาะสม

การยิงสำเร็จต้องพิจารณาจากการชนจริง ไม่ใช่ตรวจเพียงว่าตัวเลขที่กรอกตรงกับคำตอบหรือไม่

---

# 5. Level Mechanics

ใช้ Core Engine เดียวกันสำหรับทุกกลไก

## A. Direct Shot

ยิงเป้าหมายจากรังสีอ้างอิงพื้นฐาน

เหมาะสำหรับ Tutorial และด่านเริ่มต้น

## B. Rotated Reference

เปลี่ยนทิศทางของรังสีอ้างอิงให้เอียงไปในทิศทางต่าง ๆ

ส่งเสริมความเข้าใจว่าขนาดของมุมไม่ขึ้นอยู่กับการจัดวางของรูป

## C. Precision Target

ลดขนาดเป้าหมายหรือเพิ่มระยะห่าง เพื่อเพิ่มความท้าทายในการประมาณมุม

## D. Narrow Passage

ยิงผ่านช่องว่างระหว่างสิ่งกีดขวางโดยไม่ชนวัตถุอื่น

## E. Multi Target

ยิงเป้าหมายหลายจุดตามลำดับจากตำแหน่งเดิม โดยกรอกมุมใหม่ในแต่ละครั้ง

## F. Full Rotation

ยิงได้รอบทิศทาง รองรับมุมกลับและการหมุนครบหนึ่งรอบ

ทุกด่านต้องมีวิธีผ่านจริง และสามารถตรวจสอบความถูกต้องด้วยระบบคณิตศาสตร์ได้

ไม่เขียน Game Logic แยกสำหรับแต่ละด่าน ให้สร้างด่านผ่าน Level Data

---

# 6. Art Direction

## Visual Style: Premium Cozy Cartoon Indie

ยกเลิกแนว Neon Geometry, Cyberpunk และ Sci-Fi Dashboard ทั้งหมด

ใช้ธีม **Floating Islands × Fantasy Adventure × Cozy Cartoon**

ภาพรวมต้องมีความอบอุ่น สดใส มีชีวิตชีวา และดูเป็นเกมที่ได้รับการออกแบบอย่างตั้งใจ

## Visual Principles

- Beautiful cartoon illustration
- Soft pastel colors
- Rounded organic shapes
- Handcrafted feeling
- Warm and playful atmosphere
- Layered illustrated environments
- Soft lighting and shadows
- Subtle texture
- Expressive character animation
- Clean and readable typography
- Strong visual hierarchy

ไม่ต้องการภาพที่ดูเหมือนการนำรูปทรงเรขาคณิตพื้นฐานและ Gradient มาประกอบกันอย่างง่าย ๆ

แม้จะใช้ Canvas และ SVG เป็นหลัก แต่ต้องพยายามสร้างเอกลักษณ์ทางภาพให้เหมือนเกมการ์ตูนจริง

## Color Palette

- Cream: #FFF5E4
- Sky Blue: #A8D8EA
- Grass Green: #91C788
- Warm Yellow: #FFD166
- Coral: #F28C82
- Lavender: #B8A8E8
- Ink: #344054

สามารถปรับสีตามสภาพแวดล้อมของแต่ละ Chapter โดยรักษาความสอดคล้องของ Art Style

## Avoid

- Neon
- Cyberpunk
- Dark Technology UI
- Generic Dashboard
- Excessive Glassmorphism
- Excessive Gradient
- Generic AI-generated website appearance
- Card-based layout จำนวนมาก
- ภาพที่ดูเหมือนเกม Angry Birds
- ภาพที่ดูเหมือนแบบฝึกหัดสำหรับเด็กเล็ก
- การตกแต่งที่รบกวนการมองเห็นองค์ประกอบทางคณิตศาสตร์

---

# 7. Main Character

สร้าง Mascot ประจำเกมชื่อชั่วคราวว่า **PIP**

PIP เป็นหุ่นยนต์นักสำรวจตัวเล็กที่เดินทางผ่านโลกแฟนตาซี เพื่อฟื้นฟูคริสตัลพลังงานด้วยการยิงลำแสงที่แม่นยำ

## Character Design

- ตัวละครทรงกลมมน
- ดวงตาแสดงอารมณ์
- มีอุปกรณ์ยิงพลังงานขนาดเล็ก
- รูปร่างจดจำง่าย
- มีบุคลิกเป็นมิตรและขี้สงสัย
- สามารถสร้างด้วย SVG หรือ Canvas
- มี Silhouette ที่ชัดเจน

## Animation States

- Idle: ขยับตัวเล็กน้อยและกะพริบตา
- Thinking: แสดงสีหน้าสงสัย
- Charging: เตรียมยิงพลังงาน
- Shooting: ยิงลำแสงและเกิดแรงสะท้อนทางภาพเล็กน้อย
- Happy: ดีใจเมื่อยิงโดน
- Disappointed: แสดงสีหน้าเมื่อยิงพลาด
- Celebrate: ฉลองเมื่อผ่านด่าน

ไม่ต้องสร้าง Character Controller, ระบบเดิน, ระบบกระโดด หรือ Animation Engine เพิ่มเติม

ตัวละครเป็นองค์ประกอบทางภาพและ Game Feel เท่านั้น

ตำแหน่งกำเนิดลำแสงต้องตรงกับจุดยอดมุมจริง ไม่ให้ Animation ทำให้ตำแหน่งทางคณิตศาสตร์เปลี่ยนไป

---

# 8. World Design and Campaign

Campaign มีทั้งหมด 30 ด่าน แบ่งเป็น 5 Worlds

แต่ละ World ใช้ Game Engine เดียวกัน เปลี่ยนเฉพาะฉาก สี วัตถุตกแต่ง และ Level Data

## World 1: Meadow of Light

Level 1–6

Visual Theme:

- ทุ่งหญ้าสีเขียว
- ท้องฟ้าสดใส
- เมฆนุ่ม ๆ
- ดอกไม้
- เกาะลอยฟ้าขนาดเล็ก

Gameplay:

- Interactive Tutorial
- มุมพื้นฐาน
- เป้าหมายขนาดใหญ่
- เรียนรู้การกรอกมุม
- เรียนรู้ Feedback หลังยิง

## World 2: Golden Valley

Level 7–12

Visual Theme:

- หุบเขา
- ทะเลทรายสีทอง
- ก้อนหินทรงมน
- แสงอาทิตย์อบอุ่น

Gameplay:

- มุมแหลม
- มุมฉาก
- มุมป้าน
- มุมตรง
- เป้าหมายที่หลากหลายขึ้น

## World 3: Cloud Kingdom

Level 13–18

Visual Theme:

- อาณาจักรเหนือเมฆ
- เกาะลอยฟ้า
- สีฟ้าและม่วงพาสเทล
- ฉากท้องฟ้าหลายชั้น

Gameplay:

- เปลี่ยนทิศทางรังสีอ้างอิง
- มุมขนาดเดียวกันแต่จัดวางต่างกัน
- Precision Target

## World 4: Crystal Cavern

Level 19–24

Visual Theme:

- ถ้ำผลึกมหัศจรรย์
- คริสตัลหลากสี
- แหล่งแสงอบอุ่นภายในถ้ำ
- รูปทรงหินโค้งมน

Gameplay:

- สิ่งกีดขวาง
- Narrow Passage
- Multi Target
- Precision Challenge

## World 5: Beyond the Stars

Level 25–30

Visual Theme:

- โลกอวกาศแบบการ์ตูน
- ดวงดาว
- ดาวเคราะห์
- กลุ่มเมฆจักรวาลสีพาสเทล

Gameplay:

- มุมกลับ
- Full Rotation
- การยิงรอบทิศทาง
- ผสมกลไกจาก World ก่อนหน้า
- Final Precision Challenge

ไม่ต้องสร้าง Story Cutscene หรือระบบเนื้อเรื่องซับซ้อน

ใช้การเดินทางผ่าน World Map และข้อความสั้น ๆ เพื่อสร้างความรู้สึกของการผจญภัย

---

# 9. Target and Obstacle Design

## Targets

เป้าหมายเป็นคริสตัลพลังงานหรือวัตถุแฟนตาซีลอยได้

- มีจุดศูนย์กลางชัดเจน
- มีวงแหวนแสดงพื้นที่ที่สามารถยิงโดนได้จริง
- มี Idle Animation เล็กน้อยโดยไม่เปลี่ยนตำแหน่งการตรวจชน
- เมื่อยิงโดนให้เกิด Particle และ Shatter Effect

## Obstacles

- ก้อนหิน
- ผลึก
- กำแพงแฟนตาซี
- แท่งหิน
- วัตถุที่เข้ากับแต่ละ World

ขอบเขตภาพที่ใช้แสดงสิ่งกีดขวางต้องสอดคล้องกับ Collision Boundary จริง

ฉากตกแต่งต้องแยกออกจากวัตถุที่สามารถชนได้อย่างชัดเจน

---

# 10. Precision and Scoring System

แยกระหว่างการยิงโดนเป้าหมายและความแม่นยำของมุม

## Example Feedback

Your angle: 43°

Target angle: 45°

Angular error: 2°

Result: HIT

## Scoring Formula

คะแนนเต็ม 100 ต่อการยิงหนึ่งเป้าหมาย

Score = max(0, 100 − Angular Error × 5)

หากยิงพลาดหรือชนสิ่งกีดขวาง ให้ได้ 0 คะแนนจากการยิงครั้งนั้น

## Rating

- PERFECT: ยิงโดนและคลาดเคลื่อนไม่เกิน 1°
- GREAT: ยิงโดนและคลาดเคลื่อนไม่เกิน 5°
- GOOD: ยิงโดนแต่คลาดเคลื่อนมากกว่า 5°
- MISS: ยิงไม่โดนเป้าหมาย
- BLOCKED: ยิงชนสิ่งกีดขวาง

## Star System

- 3 Stars: ผ่านทุกเป้าหมายด้วย PERFECT โดยไม่มีการยิงพลาด
- 2 Stars: ผ่านทุกเป้าหมายด้วย GREAT ขึ้นไป โดยไม่มีการยิงพลาด
- 1 Star: ผ่านด่านสำเร็จ

ให้ผู้เล่นกลับมาเล่นด่านเดิมเพื่อปรับปรุงคะแนนได้

บันทึกจำนวนครั้งที่ยิง จำนวนครั้งที่พลาด และ Best Score แยกจากกัน

สำหรับด่านหลายเป้าหมาย ให้แสดงคะแนนรวมและคะแนนความแม่นยำเฉลี่ย

---

# 11. Game Modes

## Campaign Mode

- 30 ด่าน
- 5 Worlds
- World Map
- Level Progression
- Star Collection
- Best Score
- สามารถกลับมาเล่นด่านเดิมได้
- ไม่บังคับให้ได้ 3 ดาวเพื่อปลดล็อกด่านต่อไป

## Endless Mode

- สุ่มตำแหน่งเป้าหมาย
- เริ่มจากสถานการณ์ง่าย
- เพิ่มความยากอย่างค่อยเป็นค่อยไป
- เป้าหมายเล็กลงหรือรังสีอ้างอิงเปลี่ยนทิศทาง
- พลาดได้ 3 ครั้ง
- เก็บคะแนนสะสม
- บันทึก High Score
- ทุกสถานการณ์ที่สุ่มต้องสามารถยิงผ่านได้จริง

## Practice Mode

เหมาะสำหรับการเรียนรู้และใช้ในห้องเรียน

- ไม่จำกัดจำนวนครั้งในการยิง
- เลือกช่วงขนาดของมุม
- เปิดหรือปิดโพรแทรกเตอร์ได้
- เปิดหรือปิดเส้นช่วยเล็งได้
- แสดงประวัติการยิง
- แสดงความคลาดเคลื่อนเฉลี่ย
- ไม่มีการจำกัดเวลา
- ไม่มีระบบชีวิต
- ไม่มีแรงกดดันด้านคะแนน

ยังไม่ต้องสร้าง Game Mode อื่นเพิ่มเติม

---

# 12. User Interface and UX

UI ต้องให้ความรู้สึกเหมือนเกม Indie การ์ตูน ไม่ใช่ Web Application

## Main Menu

ประกอบด้วย:

- ANGLE SHOT Logo
- Mascot Animation
- Animated Illustrated Background
- Play
- Endless
- Practice
- Settings

ใช้ปุ่มขนาดใหญ่ มีรูปทรงและเอกลักษณ์เฉพาะของเกม

ไม่จัดหน้าเมนูเป็น Grid ของ Card แบบเว็บไซต์

## World Map

- แสดงเกาะหรือ World ทั้ง 5
- แสดงเส้นทางการเดินทาง
- แสดงจำนวนดาวที่ได้รับ
- แสดง World ที่ปลดล็อกแล้ว
- ใช้ภาพประกอบที่สร้างจาก SVG หรือ Canvas
- ไม่ต้องมีระบบเดินตัวละครบนแผนที่

## Gameplay Screen

ให้พื้นที่ Gameplay เป็นองค์ประกอบหลักประมาณ 75–85% ของหน้าจอ

HUD ประกอบด้วย:

- Home / Back
- Level Number
- Score
- Target Progress
- Sound Toggle
- Angle Input
- FIRE Button
- Retry

ช่องกรอกมุมต้อง:

- มีขนาดใหญ่
- อ่านง่าย
- แสดงสัญลักษณ์องศาชัดเจน
- รองรับ Keyboard
- รองรับทศนิยม
- รองรับ Touch ในอนาคต

วาง Angle Input และ FIRE Button ในตำแหน่งที่เข้าถึงได้ง่าย ไม่บังพื้นที่ Gameplay

## Level Complete

- Mascot Celebration
- Star Animation
- Total Score
- Average Angular Error
- Retry
- Next Level

ไม่จำเป็นต้องแสดงข้อมูลทั้งหมดพร้อมกันระหว่างเล่น ให้แสดงเฉพาะข้อมูลที่ผู้เล่นต้องใช้

## Typography

ใช้ฟอนต์ที่มีบุคลิกแบบเกมการ์ตูน แต่ยังอ่านง่าย

- หัวข้อมีความสนุกและจดจำได้
- ตัวเลขและข้อมูลทางคณิตศาสตร์ต้องชัดเจน
- ไม่ใช้ฟอนต์ตกแต่งกับตัวเลขสำคัญ
- เตรียมโครงสร้างให้รองรับภาษาไทยในอนาคต

## Keyboard Shortcuts

- Enter: Fire / Continue
- R: Retry
- Escape: Pause / Back

ไม่ให้ Shortcut รบกวนการกรอกตัวเลขใน Input Field

---

# 13. Game Feel and Animation

ให้ความสำคัญกับ Game Feel มากกว่าจำนวนระบบ

## Shooting Sequence

1. ผู้เล่นกด FIRE
2. PIP เตรียมตัว
3. อุปกรณ์ยิงหมุนไปยังมุมที่กำหนด
4. เกิด Charge Effect
5. ยิงลำแสง
6. เกิด Impact Effect
7. แสดง Rating และ Score
8. PIP แสดงอารมณ์ตอบสนอง

Animation ต้องกระชับ ไม่ทำให้การเล่นซ้ำรู้สึกช้า

## Visual Feedback

เมื่อยิงโดน:

- Crystal Shatter
- Sparkle Particle
- Small Celebration
- Floating Score
- Star Effect

เมื่อยิง PERFECT:

- Special Celebration
- Golden Sparkle
- Distinct Sound Effect
- PERFECT Typography Animation

เมื่อยิงพลาด:

- แสดงเส้นวิถีจริง
- แสดงขนาดของมุมที่กรอก
- แสดงขนาดของมุมเป้าหมาย
- แสดงค่าความคลาดเคลื่อน
- เปิดโอกาสให้ลองใหม่ทันที

ไม่ใช้ Effect ที่มากเกินไปจนรบกวนความชัดเจนของภาพทางคณิตศาสตร์

---

# 14. Audio Direction

เสียงต้องมีความเป็น Cozy Cartoon Game

ใช้ Web Audio API สำหรับสร้างเสียงเบื้องต้นได้ โดยไม่จำเป็นต้องดาวน์โหลด Audio Asset จำนวนมาก

Sound Effects:

- UI Button
- Charge
- Energy Shot
- Target Hit
- Perfect Hit
- Crystal Break
- Miss
- Level Complete
- World Unlock

ใช้เสียงที่นุ่มนวล สนุก และไม่สร้างความรำคาญเมื่อเล่นซ้ำ

ยังไม่จำเป็นต้องมี Background Music ใน Phase แรก

รองรับ:

- Master Volume
- Sound Toggle
- Reduced Motion

---

# 15. Educational Design

เกมต้องส่งเสริมความเข้าใจว่า:

- มุมเกิดจากรังสีสองเส้นที่มีจุดปลายร่วมกัน
- ขนาดของมุมไม่ขึ้นอยู่กับความยาวแขนมุมที่แสดง
- ขนาดของมุมไม่ขึ้นอยู่กับการจัดวางของรูป
- รังสีอ้างอิงไม่จำเป็นต้องเป็นแนวนอน
- การประมาณและการวัดมุมเป็นทักษะที่พัฒนาได้
- ความคลาดเคลื่อนน้อยลงแสดงถึงความแม่นยำที่มากขึ้น

## Practice Protractor

- จุดกึ่งกลางของโพรแทรกเตอร์ต้องตรงกับจุดยอดมุม
- แนวศูนย์องศาต้องตรงกับรังสีอ้างอิง
- แสดงสเกลอย่างถูกต้อง
- รองรับรังสีอ้างอิงที่หมุนไปในทิศทางต่าง ๆ
- ใช้โพรแทรกเตอร์ครึ่งวงกลมหรือเต็มวงตามช่วงมุมที่กำหนด

## Educational Philosophy

Mathematics is the gameplay, not an interruption.

ห้ามแทรก Quiz แบบปรนัยหรือแบบฝึกหัดที่ทำให้ Gameplay หยุดชะงักโดยไม่จำเป็น

ใช้คำศัพท์ทางคณิตศาสตร์ที่ถูกต้อง และใช้ภาษาอังกฤษแบบเข้าใจง่ายเป็นหลัก

---

# 16. Save System

ใช้ LocalStorage บันทึก:

- Unlocked Worlds
- Unlocked Levels
- Best Score per Level
- Stars per Level
- Endless High Score
- Sound Settings
- Reduced Motion Settings

เพิ่ม Save Data Version เพื่อรองรับการเปลี่ยนแปลงโครงสร้างข้อมูลในอนาคตอย่างเรียบง่าย

รองรับ Reset Progress พร้อม Confirmation Dialog

ไม่ต้องใช้ระบบบัญชี

---

# 17. Asset Creation Strategy

สร้าง Visual Asset ด้วย:

- Canvas 2D
- SVG
- CSS
- Procedural Illustration
- Reusable Drawing Functions

สร้างระบบภาพที่สามารถเปลี่ยนสีและองค์ประกอบตามแต่ละ World ได้โดยไม่ต้องสร้าง Game Engine เพิ่มเติม

ให้ความสำคัญกับ:

- Character Silhouette
- Layered Background
- Organic Shapes
- Consistent Outline
- Soft Shadow
- Color Harmony
- Small Decorative Details

ไม่จำเป็นต้องสร้าง Asset จำนวนมากตั้งแต่ต้น

เริ่มจาก Mascot หนึ่งตัว เป้าหมายหนึ่งแบบ และฉาก Meadow of Light หนึ่งชุด แล้วค่อยขยายเมื่อ Core Gameplay สมบูรณ์

หากมีข้อจำกัดในการสร้างภาพประกอบ ให้แยก Asset ออกจาก Game Logic เพื่อให้สามารถนำภาพวาดหรือ Asset ภายนอกมาแทนที่ได้ภายหลัง

---

# 18. Out of Scope

ห้ามเพิ่มระบบต่อไปนี้โดยไม่ได้รับอนุญาต:

- Level Editor
- Multiplayer
- Online Leaderboard
- User Account
- Backend
- Shop
- Currency
- Inventory
- Character Upgrade
- Skill Tree
- Physics Engine
- Projectile Gravity
- AI Opponent
- Character Movement System
- Platforming
- Complex Story
- Story Cutscene
- Mirror Reflection System
- Daily Challenge
- Time Attack
- Achievement System
- Procedural World Generation
- 3D Rendering

เป้าหมายคือ Small Complete Game ไม่ใช่ Large Unfinished Game

---

# 19. Development Roadmap

## Phase 1 — Core Prototype

เป้าหมาย: ตรวจสอบว่า Core Gameplay สนุกและถูกต้องจริง

Tasks:

- ตรวจสอบ Source Code เดิม
- เปลี่ยนระบบลากยิงเป็น Numeric Angle Input
- สร้าง Mathematical Angle System
- สร้าง Ray Casting
- สร้าง Collision Detection
- สร้าง Angular Error Calculation
- สร้าง Scoring System
- สร้าง Feedback System
- สร้าง Gameplay UI
- สร้าง Mascot PIP แบบต้นแบบ
- สร้างฉาก Meadow of Light แบบต้นแบบ
- สร้างด่านทดสอบ 6 ด่าน
- เพิ่ม Unit Tests
- ตรวจสอบ Production Build

ด่านทดสอบต้องครอบคลุม:

1. Direct Shot
2. Right Angle
3. Obtuse Angle
4. Rotated Reference
5. Obstacle
6. Full Rotation

ยังไม่ต้องสร้าง World Map, Campaign 30 ด่าน หรือ Game Mode ทั้งหมด

## Phase 2 — Art and Game Feel

- ปรับ Mascot Design
- ปรับ Cartoon Illustration
- ปรับ Art Direction
- ปรับ Typography
- Main Menu
- Gameplay UI Polish
- Animation
- Particle Effects
- Sound Effects
- Level Complete Screen
- Responsive Layout

## Phase 3 — Campaign and Replayability

- สร้าง 5 Worlds
- Campaign 30 ด่าน
- World Map
- Level Progression
- Star Collection
- Save System
- Endless Mode

## Phase 4 — Practice and Release

- Practice Mode
- Protractor
- Session Statistics
- Safari Compatibility
- iPad Touch Support
- Accessibility
- Performance Optimization
- Final Bug Fix
- Production Build
- README
- Static Deployment Preparation

---

# 20. Quality Assurance

สร้าง Automated Tests สำหรับ:

- 0°, 90°, 180°, 270°, 360°
- การกรอกมุมทศนิยม
- รังสีอ้างอิงที่หมุน
- Circular Angle Distance
- ความแตกต่างระหว่าง 359° และ 1°
- การยิงโดนขอบเป้าหมาย
- การยิงพลาด
- สิ่งกีดขวางอยู่ก่อนเป้าหมาย
- สิ่งกีดขวางอยู่หลังเป้าหมาย
- การคำนวณคะแนน
- การจัดการ Invalid Input
- ความสอดคล้องระหว่าง Rendering และ Collision
- Save Data เมื่อเริ่มพัฒนาระบบบันทึก

ตรวจสอบว่า:

- ไม่มี Console Error
- ไม่มี Gameplay State ที่ค้าง
- ไม่สามารถกด FIRE ซ้ำระหว่าง Animation ได้
- ทุกด่านสามารถผ่านได้จริง
- การเปลี่ยนขนาดหน้าจอไม่ทำให้ตำแหน่งทางคณิตศาสตร์ผิดเพี้ยน
- Production Build ผ่าน

---

# 21. Codex Usage Optimization

โปรเจกต์นี้ต้องพัฒนาโดยคำนึงถึงการประหยัด Codex Usage

- ตรวจเฉพาะไฟล์ที่เกี่ยวข้อง
- นำ Source Code เดิมกลับมาใช้เมื่อเหมาะสม
- ไม่ Rewrite โดยไม่จำเป็น
- ไม่สร้าง Architecture เกิน Scope
- ไม่เพิ่ม Dependency โดยไม่จำเป็น
- ไม่ทำ Refactoring นอกขอบเขตงาน
- ใช้ Reusable Components
- ใช้ Data-driven Level Design
- ใช้ Game Engine เดียวสำหรับทุก World
- ไม่สร้าง Visual Asset ทั้ง 5 Worlds ใน Phase แรก
- ไม่สร้างระบบที่ยังไม่จำเป็น
- ไม่เพิ่มฟีเจอร์เองนอกเหนือจาก Specification
- ใช้ Automated Tests ตรวจสอบ Logic สำคัญ
- สรุปรายงานอย่างกระชับ ไม่ต้องแสดง Source Code ทั้งหมดในรายงาน

จัดทำไฟล์:

- PROJECT_SPEC.md — Single Source of Truth
- DEVELOPMENT_LOG.md — สรุปความคืบหน้า
- README.md — วิธีเปิดโปรเจกต์

---

# 22. Current Execution Instructions

**สำหรับคำสั่งครั้งนี้ ให้ดำเนินการเฉพาะ Phase 1 — Core Prototype เท่านั้น**

ให้ดำเนินงานตามลำดับ:

1. ตรวจสอบโครงสร้างโปรเจกต์เดิม
2. บันทึก Specification นี้ลงใน PROJECT_SPEC.md
3. วางแผนแก้ไขเฉพาะส่วนที่จำเป็น
4. ลงมือพัฒนา Phase 1
5. ทดสอบระบบคณิตศาสตร์และ Gameplay
6. ตรวจสอบ Production Build
7. อัปเดต DEVELOPMENT_LOG.md
8. หยุดเมื่อ Phase 1 เสร็จ

ไม่ต้องถามยืนยันรายละเอียดเล็กน้อยที่สามารถตัดสินใจได้จาก Specification

อย่าเริ่ม Phase 2 โดยอัตโนมัติ

## Final Report

รายงานเฉพาะ:

1. สิ่งที่พัฒนาเสร็จ
2. สิ่งที่นำกลับมาใช้จากโปรเจกต์เดิม
3. ไฟล์สำคัญที่แก้ไข
4. ผลการทดสอบ
5. ผล Production Build
6. วิธีเปิดเกมบน Localhost
7. Known Issues
8. สิ่งที่ควรปรับปรุงใน Phase 2

## Final Priority

Mathematical Accuracy → Playability → Visual Quality → Maintainability → Content Quantity

สร้างเกมที่เรียบง่าย สวยงาม มีบุคลิก เล่นสนุก และสามารถพัฒนาจนเสร็จสมบูรณ์ได้จริง

Developer Credit: KOKO — MathEd32 KU

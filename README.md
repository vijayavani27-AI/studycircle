# StudyCircle — Exam Countdown, Unit Syllabus Tracker & Peer Study Planner

**Live Demo:** https://vijayavani27-ai.github.io/studycircle/  
**Hackathon:** Cosmo Hacks 2026 — Tech for Student & Community Life (College / University Division)  
**Author:** Vijayavani K (B.Tech AI & Data Science, Muthayammal Engineering College)

## Problem
During semester exams, college students track 4–6 subjects across scattered PDFs, sticky notes, and chaotic WhatsApp groups. It is hard to tell which syllabus units urgently need revision today and even harder to organize a focused peer study session with a clear agenda.

## Solution
StudyCircle is a lightweight, zero-login browser workspace that combines:
1. **Subject & Unit Syllabus Tracker:** Check off units, tag confidence (*Needs Revision*, *Comfortable*, *Mastered*), and watch live exam countdowns.
2. **Smart 5-Day Revision Generator:** Scores units by exam proximity × confidence weight to build a realistic daily plan for your chosen study hours (2–6 hrs/day).
3. **Focused Study Timer:** Built-in 25m Pomodoro and 50m Deep Work timer that logs completed study blocks directly to your overview.
4. **Peer Study-Session Coordinator:** Build a shared study agenda and export a standard `.ics` calendar invite or copy a formatted WhatsApp/Discord invite in one click.

## Tech Stack
- Vanilla HTML5, CSS3, and ES6 JavaScript (zero dependencies, instant load on GitHub Pages)
- Client-side `localStorage` persistence + JSON backup export + RFC 5545 `.ics` calendar generation

## AI Assistance Disclosure
AI coding assistants were used to help draft HTML/CSS/JS boilerplate and refine responsive styling. Feature design, priority-scoring logic, calendar invite generation, and browser testing were verified by the author.

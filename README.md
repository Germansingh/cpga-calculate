# Student SGPA & CGPA Calculator

A modern React + TypeScript + Tailwind CSS web application for calculating semester SGPA and overall CGPA.

## Features

- Dynamic subject management: add, edit, duplicate, delete subjects
- Support for internal-only courses with a "No External Exam" toggle
- Live SGPA and CGPA calculations
- Configurable grading scale
- Light and dark theme support
- Export results as CSV and printable PDF
- Auto-save to Local Storage

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the app:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Project Structure

- `src/App.tsx` — main calculator screen and state management
- `src/components` — reusable UI components
- `src/utils` — grading and calculation helpers
- `src/types.ts` — TypeScript interfaces

## Notes

This app is designed to be easy to extend with future features like grade analytics, trends, importing, and printing enhancements.

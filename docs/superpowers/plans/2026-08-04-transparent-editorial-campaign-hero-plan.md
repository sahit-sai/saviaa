# Implementation Plan - Transparent Editorial Campaign Hero

## Task 1: Update Navigation & Header CSS (`css/components.css`)
- Add styles for `.header-transparent` to support floating transparent header over 100vh hero images with white links, white brand logo, and white action icons.

## Task 2: Update Editorial Campaign Hero CSS (`css/editorial.css`)
- Add styles for `.hero-campaign`, `.hero-campaign-bg`, `.hero-campaign-content`, `.hero-campaign-title`, `.hero-campaign-label`, and `.btn-thin-outline`.

## Task 3: Rebuild Hero & Navigation HTML (`index.html`)
- Update header navigation row: `Collection`, `Categories`, `Shop`, `Designer Collection`, `About the Brand`, `Visit Store`, `Book Appointment`, `Contact`.
- Update top-right white icons: Search, Account, Wishlist, Shopping Bag.
- Build 100vh full-screen campaign hero with left-third photo framing and right-side minimalist thin serif text.

## Task 4: Verification & Git Sync
- Run `python3 verify_all_routes.py`.
- Commit and push to GitHub (`git push origin main`).

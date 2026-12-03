# Search Cost

A cross-platform desktop **Opportunity Cost & Decision Simulator** built with **Electron**, **Vue 3**, **Pinia**, and **TypeScript**. Designed for everyday decisions—such as taking a lower-paying job immediately versus waiting months for a higher-paying role—it models long-term cash flow, savings runway, break-even timing, and side-search alternatives in plain language.

## Features

* **Everyday Pay Unit Conversion:** Enter job pay **per hour**, **per month**, or **per year** (with configurable monthly work hours) and view monthly and yearly equivalents automatically.
* **Three-Way Comparison:** Compare:
  * **Lower Job Now:** Start earning immediately at the lower rate.
  * **Wait for Higher Job:** Hold out without regular pay for a chosen number of months (including monthly search costs) before starting the higher-paying role.
  * **Take Lower & Switch:** Start the lower job right away, search on the side, and switch to the higher pay after a side-search period.
* **Runway & Break-Even Insights:** Flags when waiting without work drains savings below zero and highlights which choice comes out ahead over **1 to 10 years**.
* **Yearly & Monthly Breakdown:** Switch between year-by-year and month-by-month tables to inspect balances and the leading option at every stage.
* **Local-First Desktop App:** Runs locally on Electron with zero cloud account required.

## Tech Stack

* **Desktop Shell:** Electron + `electron-vite` + `electron-builder`
* **Frontend:** Vue 3 (Composition API + `<script setup>`) + TypeScript
* **State & Calculations:** Pinia (`computed` reactive simulation engine)
* **Styling:** Tailwind CSS

## Project Structure

```text
├── build/                      # Installer & platform icon assets (icon.ico, icon.icns, etc.)
├── resources/                  # App icon & runtime assets (e.g., icon.png)
├── src/
│   ├── main/                   # Electron main process
│   ├── preload/                # Preload bridge scripts
│   └── renderer/
│       └── src/
│           ├── assets/         # Stylesheets (e.g., main.css)
│           ├── stores/         # Pinia simulator store & math engine
│           ├── App.vue         # Main simulator UI & yearly/monthly breakdown
│           └── main.ts         # Vue + Pinia entry point
├── electron.vite.config.ts     # Main, preload, and renderer Vite configuration
├── electron-builder.yml        # Packaging and installer configuration
└── package.json
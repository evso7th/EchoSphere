
# EtherMusic: Technical Overview

This document provides a technical look into the core components of the EtherMusic application: the Rhythm Box and the Autopilot engine.

## Core Technology

The entire audio engine is built on top of **Tone.js**, a powerful Web Audio framework. It's used for scheduling, synthesis, audio routing, effects, and sample playback.

---

## 1. Rhythm Box Engine

The rhythm box is not a simple step sequencer. It's a dynamic "conductor" that intelligently combines pre-defined patterns to create a non-repetitive and evolving drum track.

### 1.1. Pattern Structure

-   **Definition**: Drum patterns are defined as JavaScript objects in `src/app/page.tsx` (e.g., `rockPatterns`, `tibetPattern`).
-   **Anatomy of a Pattern**:
    -   `groove`: An array of base rhythms. These are the main beats that play most of the time.
    -   `fills`: An array of "fills" or variations. These are shorter, more complex patterns used to add interest and break monotony.
-   **Note Format**: Each pattern is a 16-step array (representing one measure in 4/4 time). A step can be:
    -   A `string` (e.g., `'C1'`) for a single drum hit.
    -   An `array` of strings (e.g., `['C1', 'E2']`) for multiple hits at the same time.
    -   `null` for a rest.

### 1.2. The Conductor

The heart of the rhythm box is a master scheduling loop created with `Tone.Transport.scheduleRepeat`.

-   **Location**: `initializeAudio` function in `src/app/page.tsx`.
-   **Timing**: The conductor wakes up precisely at the start of every measure (`'1m'`).
-   **Decision Logic**:
    1.  A `measureCountRef` tracks the number of measures played.
    2.  Every 4th measure (`measureCountRef.current % 4 === 3`), the conductor decides to play a **fill**. It randomly selects one from the `fills` array of the active pattern.
    3.  In all other measures, it plays a **groove**, randomly selecting from the `groove` array.
    4.  It then clears the notes of the previous measure and populates two `Tone.Part` instances with the notes for the upcoming measure.

### 1.3. Sound Generation

The notes from the patterns are played by two different types of instruments running in parallel:

1.  **Drum Samplers (`drumPart`)**:
    -   This `Tone.Part` triggers `Tone.Player` instances, which play pre-loaded `.wav` samples for realistic drum sounds (kicks, snares, hi-hats, etc.). The mapping is defined in `initializeAudio`.
2.  **Drum Synths (`synthPart`)**:
    -   This `Tone.Part` triggers `Tone.MembraneSynth` (for the kick `C1`) and `Tone.NoiseSynth` (for the snare `D1`). This adds synthesized layers to the kick and snare, giving them more body and electronic flavor.

This dual-layer approach (samples + synths) is what gives the rhythm section its unique, rich, and powerful sound.

---

## 2. Autopilot Engine

The Autopilot engine algorithmically generates original bass and melody lines based on user-selected musical scales and styles. The core of this engine is in `src/lib/music-engine.ts`.

### 2.1. Generation Styles

Each `AutopilotStyle` (e.g., 'Ambient', 'Wind', 'Primes') uses a different algorithmic approach to generate music.

### 2.2. L-Systems (Lindenmayer Systems)

-   **What they are**: L-systems are a type of formal grammar, often used to model the growth of plants. In our case, we use them to "grow" musical patterns.
-   **How it works**:
    1.  **Axiom**: We start with a simple string of characters (e.g., `'F-F'`). This is the "seed".
    2.  **Rules**: We define replacement rules (e.g., `F` becomes `F-F++F-F`).
    3.  **Iteration**: We apply the rules repeatedly, making the string longer and more complex with each iteration.
-   **Interpretation**: The final, complex string is then "interpreted" as musical commands:
    -   `F` or `G`: Play a note from the current scale.
    -   `+`: Go up one step in the scale.
    -   `-`: Go down one step in the scale.
    -   `[`: Push the current note onto a stack (like a musical "branch").
    -   `]`: Pop a note from the stack, returning to a previous musical idea.
-   **Usage**: L-systems are the backbone of the 'Ambient', 'House', 'Sequence', 'Wind', and 'Chimes' styles, creating everything from slow, evolving melodies to fast, arpeggiated sequences.

### 2.3. Prime Numbers

-   **Style**: Used in the 'Primes' style for generating less predictable, more experimental melodies.
-   **How it works**:
    1.  A list of prime numbers is generated.
    2.  Each prime number is used to determine two things:
        -   The **pitch** of the next note (by taking the prime number modulo the number of available frequencies in the scale).
        -   The **timing** of the next note (the prime number determines the time interval before the next note is played).
    3.  This creates a non-linear, somewhat organic-sounding sequence that avoids simple repetition.

### 2.4. Putting It Together

-   The `generateAutopilotPattern` function is the main entry point.
-   Based on the selected `style` and the allowed `frequencies` (from the user's chosen key and scale), it generates an array of `NoteEvent` objects.
-   These note events are then loaded into dedicated `Tone.Part` instances for the Autopilot's bass and melody synths, which play them in a loop.

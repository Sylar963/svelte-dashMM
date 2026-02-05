# Svelte-DashMM Color Palette

This guide defines the semantic meaning of colors in the Thalex Dashboard.

## Base Layers
| Color | Hex | Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Deep Space** | `#050505` | `--bg-deep` | Root background. |
| **Surface** | `#0a0a0a` | `--bg-surface` | Secondary containers. |
| **Glass** | `rgba(255, 255, 255, 0.03)` | `--glass-bg` | Panel backgrounds. |

## Semantic Accents
| Color | Hex | Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Neon Mint** | `#00ff9d` | `--primary` | Success, Active, Positive PNL. |
| **Cyber Blue** | `#00d2ff` | `--info` | Market data, Charts, Informational icons. |
| **Neon Red** | `#ff4d4d` | `--danger` | Error, Negative PNL, Warnings. |
| **Gold** | `#ffb302` | `--warning` | Pending actions, Margin alerts. |

## Text Hierarchy
| Color | Hex | Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Pure White** | `#ffffff` | `--text-main` | Primary reading content. |
| **Slate Gray** | `#888888` | `--text-muted` | Labels, secondary info, timestamps. |

> [!IMPORTANT]
> Always use CSS variables instead of hardcoded hex values to ensure consistency and support future theme updates.

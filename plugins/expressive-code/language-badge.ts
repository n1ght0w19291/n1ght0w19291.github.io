/**
 * Language badge plugin: shows the code block language, detected automatically.
 * Based on the discussion at https://github.com/expressive-code/expressive-code/issues/153#issuecomment-2282218684
 */
import { definePlugin } from "@expressive-code/core";

export function pluginLanguageBadge() {
	return definePlugin({
		name: "Language Badge",
		baseStyles: () => `
      [data-language]::before {
        position: absolute;
        z-index: 2;
        right: 0.5rem;
        top: 0.5rem;
        padding: 0.1rem 0.5rem;
        content: attr(data-language);
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
        font-weight: bold;
        text-transform: uppercase;
        color: var(--color-fg-muted);
        background: var(--color-bg-muted);
        border-radius: 0.5rem;
        pointer-events: none;
        transition: opacity 0.3s;
        opacity: 0;
      }
      
      /* Show the badge on code blocks (not on blocks with a title) */
      .frame[data-language]:not(.has-title) {
        @media (hover: none) {
          & [data-language]::before {
            opacity: 1;
            margin-right: 3rem;
          }
          & [data-language]:active::before {
            opacity: 0;
          }
        }
        @media (hover: hover) {
          & [data-language]::before {
            opacity: 1;
          }
          &:hover [data-language]::before {
            opacity: 0;
          }
        }
      }
      
      /* Hide the badge on terminal blocks */
      .frame[data-language="bash"],
      .frame[data-language="sh"],
      .frame[data-language="shell"],
      .frame[data-language="zsh"],
      .frame[data-language="fish"],
      .frame[data-language="powershell"],
      .frame[data-language="ps1"],
      .frame[data-language="shellsession"],
      .frame[data-language="console"] {
        & [data-language]::before {
          opacity: 0 !important;
        }
      }
    `,
	});
}
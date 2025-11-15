/**
 * Parse SRT subtitle file to structured subtitle cues
 */

export interface SubtitleCue {
    index: number;
    startTime: number; // seconds
    endTime: number;   // seconds
    text: string;
}

/**
 * Convert SRT timestamp (00:00:20,000) to seconds
 */
function parseTimestamp(timestamp: string): number {
    const match = timestamp.match(/(\d{2}):(\d{2}):(\d{2}),(\d{3})/);
    if (!match) return 0;

    const hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const seconds = parseInt(match[3], 10);
    const milliseconds = parseInt(match[4], 10);

    return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
}

/**
 * Parse SRT content to array of subtitle cues
 */
export function parseSRT(srtContent: string): SubtitleCue[] {
    const cues: SubtitleCue[] = [];
    
    // Split by double newline to get individual subtitle blocks
    const blocks = srtContent.trim().split(/\n\s*\n/);

    for (const block of blocks) {
        const lines = block.trim().split('\n');
        
        if (lines.length < 3) continue; // Invalid block

        // Line 0: index
        const index = parseInt(lines[0], 10);
        if (isNaN(index)) continue;

        // Line 1: timestamp (00:00:20,000 --> 00:00:24,400)
        const timestampMatch = lines[1].match(/(\S+)\s*-->\s*(\S+)/);
        if (!timestampMatch) continue;

        const startTime = parseTimestamp(timestampMatch[1]);
        const endTime = parseTimestamp(timestampMatch[2]);

        // Lines 2+: subtitle text (can be multiple lines)
        const text = lines.slice(2).join('\n');

        cues.push({
            index,
            startTime,
            endTime,
            text,
        });
    }

    return cues;
}

/**
 * Fetch and parse SRT from URL
 */
export async function fetchAndParseSRT(url: string): Promise<SubtitleCue[]> {
    try {
        const response = await fetch(url);
        const srtContent = await response.text();
        return parseSRT(srtContent);
    } catch (error) {
        console.error('Error fetching SRT:', error);
        return [];
    }
}

/**
 * Get current subtitle text for given time
 */
export function getCurrentSubtitle(cues: SubtitleCue[], currentTime: number): string {
    const cue = cues.find((c) => currentTime >= c.startTime && currentTime <= c.endTime);
    return cue?.text ?? '';
}

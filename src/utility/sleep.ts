/**
 * Pauses the execution for a specified duration.
 * @param milliseconds The number of milliseconds to pause execution.
 * @returns A promise that resolves after the specified duration.
 */
export async function sleep(milliseconds: number): Promise<void> {
    // Return a promise that resolves after the specified number of milliseconds.
    return new Promise((resolve) => { setTimeout(resolve, milliseconds); });
}

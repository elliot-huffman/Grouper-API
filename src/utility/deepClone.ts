/**
 * Creates a deep clone of the provided object.
 * @param inputObject The object to be cloned.
 * @returns Copy of the original object that is decoupled from the original reference.
 * @throws {TypeError} If the input is not a non-null object or contains circular references.
 */
export function deepClone<T>(inputObject: T): T {
    // #region Input Validation
    if (inputObject === null || typeof inputObject !== 'object') { throw new TypeError('Input must be a non-null object', { 'cause': 'Input validation!' }); }
    // #endregion Input Validation

    /** Serialize the input object to a JSON string to decouple it from the original reference. */
    const serializedObject = JSON.stringify(inputObject); // This will throw if the object contains circular references, which we do not support.

    // Parse the serialized object back into binary form
    return JSON.parse(serializedObject) as T;
}

/**
 * The few Electron types the Builder's main-process code names without importing `electron`.
 *
 * The sopack build installs each release through the Builder's own installer (`@builder/main/packs/install-file`), and
 * that module's imports reach `credential-protection.ts`, which reads `Electron.SafeStorage` and `Electron.CommandLine`
 * from the global namespace the `electron` package declares. In the Builder that namespace is always there, because its
 * entry point imports `electron`; nothing here does, and installing Electron for its types would fetch its binary too.
 * So this declares those two interfaces, with Electron's own signatures, for type-checking only. When a new Builder
 * pulls in another `Electron.*` type, `npm run typecheck` names it, and it is added here.
 */
declare namespace Electron {
  interface SafeStorage {
    isAsyncEncryptionAvailable(): Promise<boolean>;
    encryptStringAsync(plainText: string): Promise<Buffer>;
    decryptStringAsync(encrypted: Buffer): Promise<{ shouldReEncrypt: boolean; result: string }>;
  }

  interface CommandLine {
    appendSwitch(the_switch: string, value?: string): void;
    hasSwitch(the_switch: string): boolean;
    removeSwitch(the_switch: string): void;
  }
}

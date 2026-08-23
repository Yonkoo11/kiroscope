export type ErrorCode =
  | "USAGE_INVALID"
  | "INPUT_INVALID"
  | "ROOT_UNSAFE"
  | "INPUT_LIMIT_EXCEEDED"
  | "BUNDLE_INVALID"
  | "EXPORT_FAILED"
  | "INTERNAL_FAILURE";

export interface ErrorEnvelope {
  schemaVersion: "1.0.0";
  code: ErrorCode;
  message: string;
  recovery?: string;
  exitClassification: "usage" | "invalid" | "internal";
}

export class CliFailure extends Error {
  public constructor(
    public readonly envelope: ErrorEnvelope,
    public readonly exitCode: number,
  ) {
    super(envelope.message);
  }
}

export function usageFailure(message: string): CliFailure {
  return new CliFailure(
    {
      schemaVersion: "1.0.0",
      code: "USAGE_INVALID",
      message,
      recovery: "Run kiroscope --help for the supported command syntax.",
      exitClassification: "usage",
    },
    64,
  );
}

export function safeOperationalFailure(error: unknown): CliFailure {
  if (error instanceof CliFailure) return error;
  const message = error instanceof Error ? error.message : "Unexpected failure";
  if (/symbolic link|escaped|\.kiro path|root/iu.test(message)) {
    return new CliFailure(
      {
        schemaVersion: "1.0.0",
        code: "ROOT_UNSAFE",
        message: "The selected repository root is unsafe.",
        recovery: "Use a real directory with no symbolic links in its project .kiro tree.",
        exitClassification: "invalid",
      },
      64,
    );
  }
  if (/limit|exceed/iu.test(message)) {
    return new CliFailure(
      {
        schemaVersion: "1.0.0",
        code: "INPUT_LIMIT_EXCEEDED",
        message: "The selected input exceeds a safety limit.",
        recovery: "Reduce the number or size of committed Kiro assets.",
        exitClassification: "invalid",
      },
      64,
    );
  }
  return new CliFailure(
    {
      schemaVersion: "1.0.0",
      code: "INTERNAL_FAILURE",
      message: "KiroScope could not complete the operation safely.",
      recovery: "Run again with a valid local input; report the failure if it persists.",
      exitClassification: "internal",
    },
    70,
  );
}

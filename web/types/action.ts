export type ActionFailure = {
  ok: false;
  error: string;
  fieldErrors?: Partial<Record<string, string>>;
};

export type ActionResult<Data> = { ok: true; data: Data } | ActionFailure;

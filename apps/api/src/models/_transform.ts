/**
 * Shared schema options: expose `id` (string), drop `_id`/`__v`, and strip any
 * field listed in `hidden` (e.g. passwordHash) from JSON output.
 *
 * Return type is intentionally inferred (not annotated as `SchemaOptions`) so it
 * stays assignable to each `new Schema<T>(...)` call's typed options parameter.
 */
export function baseSchemaOptions(hidden: string[] = []) {
  return {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transform(_doc: unknown, ret: Record<string, any>) {
        ret.id = ret._id?.toString();
        delete ret._id;
        for (const key of hidden) delete ret[key];
        return ret;
      },
    },
  };
}

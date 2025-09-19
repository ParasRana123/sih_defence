declare module 'express' {
  export * from 'express-serve-static-core';
  const e: any;
  export default e;
}

declare module 'jsonwebtoken' {
  export function sign(payload: any, secretOrPrivateKey: string, options?: any): string;
  export function verify(token: string, secretOrPrivateKey: string, options?: any): any;
  export type JwtPayload = any;
}

declare module 'bcrypt' {
  export function hash(data: string, saltOrRounds: number): Promise<string>;
  export function compare(data: string, encrypted: string): Promise<boolean>;
  const _default: {
    hash: typeof hash;
    compare: typeof compare;
  };
  export default _default;
}

declare module 'cors' {
  import { RequestHandler } from 'express-serve-static-core';
  const cors: (options?: any) => RequestHandler;
  export default cors;
}

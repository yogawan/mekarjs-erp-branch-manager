import { authHandlers } from "./auth";
import { customerHandlers } from "./customer";
import { financeHandlers } from "./finance";
import { productHandlers } from "./product";
import { purchaseHandlers } from "./purchase";
import { saleHandlers } from "./sale";

export const handlers = [
  ...authHandlers,
  ...productHandlers,
  ...financeHandlers,
  ...saleHandlers,
  ...purchaseHandlers,
  ...customerHandlers,
];

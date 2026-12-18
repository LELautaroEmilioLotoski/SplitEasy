import { Request, Response } from "express";
import * as settlementService from "../services/settlement.service";

export async function getSettlementsHandler(req: Request, res: Response): Promise<void> {
  const view = await settlementService.getSettlements(String(req.params.token));
  res.json(view);
}

export async function updateSettlementHandler(req: Request, res: Response): Promise<void> {
  const view = await settlementService.updateSettlement(
    String(req.params.token),
    String(req.params.id),
    req.body
  );
  res.json(view);
}
import type { RequestHandler } from 'express';
import * as crud from '../services/crud.service.js';
import type { ResourceDef } from '../services/resources.js';
import { ok, param, send } from '../utils/http.js';

export const crudController = (def: ResourceDef) => ({
  list: (async (req, res) => {
    const { items, meta } = await crud.list(def, req.query);
    ok(res, items, meta);
  }) as RequestHandler,
  get: send((req) => crud.get(def, param(req, 'id'))),
  create: send((req) => crud.create(def, req.body, req.actor!), 201),
  update: send((req) => crud.update(def, param(req, 'id'), req.body, req.actor!)),
  remove: send(async (req) => { await crud.remove(def, param(req, 'id'), req.actor!); return null; }),
});

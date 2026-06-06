import { Request, Response } from 'express';

function renderHtml(title: string, body: string) {
  return `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <style>
      body { font-family: Arial, sans-serif; background: #f5f7fa; color: #191c21; padding: 32px; }
      .card { max-width: 560px; margin: 40px auto; background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 12px 32px rgba(0,0,0,.08); }
      h1 { margin-top: 0; color: #005faf; }
      p { line-height: 1.6; }
      code { background: #eef3ff; padding: 2px 6px; border-radius: 6px; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${title}</h1>
      <p>${body}</p>
    </div>
  </body>
</html>`;
}

export const payosReturnPage = (req: Request, res: Response) => {
  const orderCode = String(req.query.orderCode ?? '');
  const status = String(req.query.status ?? 'PENDING');
  res
    .status(200)
    .type('html')
    .send(
      renderHtml(
        'Thanh toan da tiep nhan',
        `Ban co the quay lai ung dung. Ma don <code>${orderCode || '---'}</code> dang co trang thai <code>${status}</code>.`,
      ),
    );
};

export const payosCancelPage = (req: Request, res: Response) => {
  const orderCode = String(req.query.orderCode ?? '');
  res
    .status(200)
    .type('html')
    .send(
      renderHtml(
        'Thanh toan da huy',
        `Giao dich cho don <code>${orderCode || '---'}</code> da bi huy. Ban co the quay lai ung dung de tao ma thanh toan moi.`,
      ),
    );
};

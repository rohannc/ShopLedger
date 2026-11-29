var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function assertFigures(order, expectedInvoice, expectedRows, expectedCheckout) {
  var figures = invoice.computeInvoiceFigures(order);
  var checkout = pricing.computeTotals(order.items, order.coupon);
  var fields = ['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total'];
  var pickTotals = function (result) {
    return Object.fromEntries(fields.map(function (field) {
      return [field, result[field]];
    }));
  };

  assert.deepEqual(pickTotals(figures), expectedInvoice);
  assert.deepEqual(figures.rows.map(function (row) {
    return { hsn: row.hsn, gstPercent: row.gstPercent, lineTax: row.lineTax };
  }), expectedRows);
  assert.deepEqual(pickTotals(checkout), expectedCheckout);
}

// Saved checkout lines carry HSN. An undefined gstRate exercises that shape.
test('CURRENT BEHAVIOUR: #1001-style invoice uses mixed HSN slabs without gstRate', function () {
  assertFigures({
    coupon: '',
    items: [
      { name: 'Toor dal', price: 165, qty: 2, hsn: '0713', gstRate: undefined },
      { name: 'Ghee', price: 280, qty: 1, hsn: '0405', gstRate: undefined }
    ]
  }, {
    subtotal: 610, discount: 0, tax: 50.1, cgst: 25.05, sgst: 25.05, total: 660.1
  }, [
    { hsn: '0713', gstPercent: 5, lineTax: 16.5 },
    { hsn: '0405', gstPercent: 12, lineTax: 33.6 }
  ], {
    subtotal: 610, discount: 0, tax: 50.1, cgst: 25.05, sgst: 25.05, total: 660.1
  });
});

test('CURRENT BEHAVIOUR: #1002-style invoice applies SAVE10 before GST', function () {
  assertFigures({
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 640, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Sunflower oil', price: 190, qty: 2, hsn: '1512', gstRate: 5 }
    ]
  }, {
    subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9
  }, [
    { hsn: '1006', gstPercent: 5, lineTax: 28.8 },
    { hsn: '1512', gstPercent: 5, lineTax: 17.1 }
  ], {
    subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9
  });
});

test('CURRENT BEHAVIOUR: #1004-style invoice applies the SAVE10 cap', function () {
  assertFigures({
    coupon: 'SAVE10',
    items: [
      { name: 'Groundnut oil', price: 1120, qty: 2, hsn: '1508', gstRate: undefined }
    ]
  }, {
    subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5
  }, [
    { hsn: '1508', gstPercent: 5, lineTax: 104.5 }
  ], {
    subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5
  });
});

test('CURRENT BEHAVIOUR: #1008-style invoice matches checkout at 18% without a coupon', function () {
  assertFigures({
    coupon: '',
    items: [
      { name: 'Tea', price: 140, qty: 1, hsn: '0902', gstRate: undefined },
      { name: 'Kokum concentrate', price: 180, qty: 2, hsn: '2106', gstRate: undefined }
    ]
  }, {
    subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590
  }, [
    { hsn: '0902', gstPercent: 18, lineTax: 25.2 },
    { hsn: '2106', gstPercent: 18, lineTax: 64.8 }
  ], {
    subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590
  });
});

test('invoice matches checkout for mixed HSN slabs with capped SAVE10', function () {
  var order = {
    coupon: 'SAVE10',
    items: [
      { name: 'Groundnut oil', price: 1120, qty: 2, hsn: '1508' },
      { name: 'Ghee', price: 450, qty: 1, hsn: '0405' }
    ]
  };
  var checkout = pricing.computeTotals(order.items, order.coupon);
  var figures = invoice.computeInvoiceFigures(order);

  assert.equal(checkout.discount, 150);
  assert.equal(figures.subtotal, checkout.subtotal);
  assert.equal(figures.discount, checkout.discount);
  assert.equal(figures.tax, checkout.tax);
  assert.equal(figures.cgst, checkout.cgst);
  assert.equal(figures.sgst, checkout.sgst);
  assert.equal(figures.total, checkout.total);
  assert.deepEqual(figures.rows.map(function (row) {
    return [row.hsn, row.gstPercent, row.lineTax];
  }), checkout.lines.map(function (line) {
    return [line.hsn, line.gstPercent, line.tax];
  }));
});

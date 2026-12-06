//
// This panel will create or edit an invoice
//
function ciniki_sapos_invoice() {
    this.invoiceTypes = {};
    this.invoiceStatuses = {
        '10':'Entered',
        '20':'Pending Manufacturing',
        '30':'Pending Shipping',
        '40':'Payment Required',
        '50':'Paid',
        '55':'Refund Required',
        '60':'Refunded',
        '65':'Void',
        };
    this.orderStatuses = {
        '10':'Incomplete',
        '15':'On Hold',
        '20':'Pending Manufacturing',
        '30':'Pending Shipping',
        '40':'Payment Required',
        '50':'Fulfilled',
        '55':'Refund Required',
        '60':'Refunded',
        '65':'Void',
        };
    this.paymentStatuses = {
        '0':'None Required',
        '10':'Required',
        '40':'Deposit',
        '50':'Paid',
        '55':'Refund Required',
        '60':'Refunded',
        };
    this.shippingStatuses = {
        '0':'None',
        '10':'Required',
        '30':'Partial Shipment',
        '50':'Shipped',
        };
    this.manufacturingStatuses = {
        '0':'None',
        '10':'Required',
        '30':'In Progress',
        '50':'Completed',
        };
    this.donationreceiptStatuses = {
        '0':'N/A',
        '20':'Pending',
        '40':'Printed',
        '60':'Mailed',
        '70':'Emailed',
        '80':'Received',
        };
    this.preorderStatuses = {
        '0':'N/A',
        '10':'Ordered',
        '30':'Shipped',
        '50':'Completed',
        };
    this.taxTypeOptions = {};
    this.transactionTypes = {
        '10':'Deposit',
        '20':'Payment',
        '60':'Refund',
        };
    this.transactionSources = {
        '10':'Paypal',
        '20':'Square',
        '30':'Stripe',
        '50':'Visa',
        '55':'Mastercard',
        '60':'Discover',
        '65':'Amex',
        '80':'Credit Card',
        '90':'Debit Card',
        '100':'Cash',
        '105':'Cheque',
        '110':'Email Transfer',
        '115':'Gift Certificate',
        '120':'Other',
        };
    this.invoiceFlags = {
        '1':{'name':'Hide Savings'},
        };
    this.colours = {};

    //
    // The invoice panel
    //
    this.init = function() {
        this.invoice = new M.panel('Invoice',
            'ciniki_sapos_invoice', 'invoice',
            'mc', 'medium mediumaside', 'sectioned', 'ciniki.sapos.invoice.invoice');
        this.invoice.invoice_id = 0;
        this.invoice.nextShipmentNumber = '1';
        this.invoice.data = {};
        this.invoice.prevnext = {'prev_id':0, 'next_id':0, 'list':[]};
        this.invoice.sections = {
            'details':{'label':'', 'aside':'yes', 'list':{
                'invoice_number':{'label':'Invoice #'},
                'po_number':{'label':'PO #'},
    //              'status_text':{'label':'Status'},
                'work_type':{'label':'Work Type',
                    'visible':function() { return M.modFlagSet('ciniki.sapos', 0x020000); },
                    },
                'payment_status_text':{'label':'Payment'},
                'shipping_status_text':{'label':'Shipping'},
                'manufacturing_status_text':{'label':'Manufacturing'},
                'invoice_date':{'label':'Invoice Date'},
                'due_date':{'label':'Due Date'},
                'flags_text':{'label':'Options', 'visible':'no'},
                'submitted_by':{'label':'Submitted By', 'visible':'no'},
                'receipt_number':{'label':'Receipt #', 'visible':'no'},
                'stripe_pm_id':{'label':'Stripe PM', 'visible':'no'},
                }},
            'customer_notes':{'label':'Customer Notes', 'aside':'yes', 'visible':'no', 'type':'html'},
            'internal_notes':{'label':'Internal Notes', 'aside':'yes', 'visible':'no', 'type':'html'},
            'customer_details':{'label':'', 'aside':'yes', 'type':'simplegrid', 'num_cols':2,
                'cellClasses':['label',''],
                'addTxt':'Edit',
                'addFn':'M.startApp(\'ciniki.customers.edit\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'next\':\'M.ciniki_sapos_invoice.updateInvoiceCustomer\',\'action\':\'edit\',\'customer_id\':M.ciniki_sapos_invoice.invoice.data.customer_id});',
                'changeTxt':'Change customer',
                'changeFn':'M.startApp(\'ciniki.customers.edit\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'next\':\'M.ciniki_sapos_invoice.updateInvoiceCustomer\',\'action\':\'change\',\'current_id\':M.ciniki_sapos_invoice.invoice.data.customer_id,\'customer_id\':0});',
                },
/*            '_customer_buttons':{'label':'', 'size':'half', 'aside':'yes', 'buttons':{
                'add':{'label':'Add Customer', 
                    'visible':function() { return M.ciniki_sapos_invoice.invoice.data.customer_id == 0 ? 'yes' : 'no';},
                    'fn':'M.startApp(\'ciniki.customers.edit\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'next\':\'M.ciniki_sapos_invoice.updateInvoiceCustomer\',\'action\':\'edit\',\'customer_id\':M.ciniki_sapos_invoice.invoice.data.customer_id});',
                    },
                'edit':{'label':'Edit Customer', 
                    'visible':function() { return M.ciniki_sapos_invoice.invoice.data.customer_id > 0 ? 'yes' : 'no';},
                    'fn':'M.startApp(\'ciniki.customers.edit\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'next\':\'M.ciniki_sapos_invoice.updateInvoiceCustomer\',\'action\':\'edit\',\'customer_id\':M.ciniki_sapos_invoice.invoice.data.customer_id});',
                    },
                'change':{'label':'Change Customer',
                    'visible':function() { return M.ciniki_sapos_invoice.invoice.data.customer_id > 0 ? 'yes' : 'no';},
                    'fn':'M.startApp(\'ciniki.customers.edit\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'next\':\'M.ciniki_sapos_invoice.updateInvoiceCustomer\',\'action\':\'change\',\'current_id\':M.ciniki_sapos_invoice.invoice.data.customer_id,\'customer_id\':0});',
                    },
                }}, */
            'shipping':{'label':'', 'aside':'yes', 'visible':'no', 'list':{
    //              'shipping_name':{'label':'Ship To'},
                'shipping_address':{'label':'Ship To'},
                }},
            'billing':{'label':'', 'aside':'yes', 'visible':'no', 'list':{
    //              'billing_name':{'label':'Bill To'},
                'billing_address':{'label':'Bill To'},
                }},
            'work':{'label':'', 'aside':'yes', 'visible':'no', 'list':{
    //              'billing_name':{'label':'Bill To'},
                'work_address':{'label':'Work Location'},
                }},
            'costing':{'label':'Costing', 'type':'simplegrid', 'num_cols':7, 'aside':'yes',
                'visible':function() { 
                        if( M.ciniki_sapos_invoice.invoice.data.invoice_type == 90 ) { 
                            return M.modSettingSet('ciniki.sapos','quote-costing');
                        }
                        if( M.ciniki_sapos_invoice.invoice.data.invoice_type == 10 ) { 
                            return M.modSettingSet('ciniki.sapos','invoice-costing');
                        }
                    return 'no';
                    },
                'headerValues':['Description', 'Qty', 'Cost', 'Price', 'Total', 'Margin', '%'],
                'headerClasses':['', 'alignright', 'alignright', 'alignright', 'alignright', 'alignright', 'alignright'],
                'cellClasses':['', 'alignright', 'alignright', 'alignright', 'alignright', 'alignright', 'alignright'],
                'footerClasses':['', 'alignright', 'alignright', 'alignright', 'alignright', 'alignright', 'alignright'],
                'sortable':'yes',
                'sortTypes':['text','number','number','number','number','number','number'],
                'addTxt':'Add',
                'addTopFn':'M.ciniki_sapos_invoice.costing.open(\'M.ciniki_sapos_invoice.showInvoice();\',0,M.ciniki_sapos_invoice.invoice.invoice_id);',
                },
            'shipitems':{'label':'', 'type':'simplegrid', 'num_cols':7,
                'headerValues':['Description', 'Qty', 'Inv', 'B/O', 'Shp', 'Price', 'Total'],
                'headerClasses':['', 'alignright', 'alignright', 'alignright', 'alignright', 'alignright', 'alignright'],
                'cellClasses':['multiline', 'alignright', 'alignright', 'alignright', 'alignright', 'multiline alignright', 'multiline alignright'],
                'sortable':'yes',
                'sortTypes':['text','number','number','number','number','number','number'],
                'addTxt':'Add',
                'addFn':'M.ciniki_sapos_invoice.item.open(\'M.ciniki_sapos_invoice.showInvoice();\',0,M.ciniki_sapos_invoice.invoice.invoice_id);',
                'noData':'No items',
                },
            'items':{'label':'', 'type':'simplegrid', 'num_cols':4,
                'headerValues':['#', 'Description', 'Quantity/Price', 'Total'],
                'headerClasses':['', '', 'alignright', 'alignright'],
                'cellClasses':['alignright','multiline', 'multiline alignright', 'multiline alignright'],
                'sortable':'yes',
                'sortTypes':['number', 'text','number','number'],
                'addTxt':'Add',
                'addFn':'M.ciniki_sapos_invoice.item.open(\'M.ciniki_sapos_invoice.showInvoice();\',0,M.ciniki_sapos_invoice.invoice.invoice_id);',
                },
            'tallies':{'label':'', 'type':'simplegrid', 'num_cols':2,
                'headerValues':null,
                'cellClasses':['alignright','alignright'],
                },
            'transactions':{'label':'Transactions', 'type':'simplegrid', 'num_cols':3,
                'headerValues':null,
                'cellClasses':['', '', 'alignright'],
                },
// Note: The following shipments are overdesigned for a specific customer and need to be fixed for general use
/*            'shipments':{'label':'Shipments', 'type':'simplegrid', 'num_cols':4,
                'headerValues':['#', 'Pack Date', 'Ship Date', 'Status'],
                'cellClasses':[''],
                'addTxt':'Add Shipment',
                'addFn':'M.startApp(\'ciniki.sapos.shipment\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'shipment_id\':0, \'invoice_id\':M.ciniki_sapos_invoice.invoice.invoice_id,\'shipment_number\':M.ciniki_sapos_invoice.invoice.nextShipmentNumber});',
                }, */
            'messages':{'label':'Messages', 'visible':'yes', 'type':'simplegrid', 'num_cols':2,
                'cellClasses':['multiline', 'multiline'],
                'addTxt':'Email Customer',
                'addFn':'M.ciniki_sapos_invoice.email.open(\'M.ciniki_sapos_invoice.showInvoice();\',M.ciniki_sapos_invoice.invoice.data);',
                },
            '_buttons':{'label':'', 'buttons':{
                'shipped':{'label':'Order Shipped', 
                    'visible':function() { return M.ciniki_sapos_invoice.invoice.data.status == 30 ? 'yes' : 'no'; },
                    'fn':'M.ciniki_sapos_invoice.orderShipped(M.ciniki_sapos_invoice.invoice.invoice_id);',
                    },
                'record':{'label':'Record Transaction', 'fn':'M.ciniki_sapos_invoice.transaction.open(\'M.ciniki_sapos_invoice.showInvoice();\',0,M.ciniki_sapos_invoice.invoice.invoice_id,\'now\',M.ciniki_sapos_invoice.invoice.data.balance_amount_display);'},
//                'terminal':{'label':'Process Payment', 'fn':'M.startApp(\'ciniki.sapos.terminal\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'detailsFn\':M.ciniki_sapos_invoice.terminalDetails});'},
//                'submitorder':{'label':'Submit Order', 'fn':'M.ciniki_sapos_invoice.submitOrder(M.ciniki_sapos_invoice.invoice.invoice_id);'},
                'applydiscount':{'label':'Apply Discount', 'fn':'M.ciniki_sapos_invoice.applyDiscount(M.ciniki_sapos_invoice.invoice.invoice_id);'},
                'picklist':{'label':'Print Pick/Pack', 'fn':'M.ciniki_sapos_invoice.printPickList(M.ciniki_sapos_invoice.invoice.invoice_id);'},
                'print':{'label':'Print Invoice', 'fn':'M.ciniki_sapos_invoice.printInvoice(M.ciniki_sapos_invoice.invoice.invoice_id);'},
                'printdonationreceipt':{'label':'Print Donation Receipt', 
                    'visible':function() { return M.ciniki_sapos_invoice.invoice.data.donations != null && M.ciniki_sapos_invoice.invoice.data.donations == 'yes' && M.ciniki_sapos_invoice.invoice.data.receipt_number != '' ? 'yes' : 'no'; },
                    'fn':'M.ciniki_sapos_invoice.printDonationReceipt(M.ciniki_sapos_invoice.invoice.invoice_id);',
                    },
                'printquote':{'label':'Print Quote', 'fn':'M.ciniki_sapos_invoice.printQuote(M.ciniki_sapos_invoice.invoice.invoice_id);'},
//                'printenv':{'label':'Print Envelope', 'fn':'M.ciniki_sapos_invoice.printEnvelope(M.ciniki_sapos_invoice.invoice.invoice_id);'},
    //              'email':{'label':'Email Customer', 'fn':'M.ciniki_sapos_invoice.emailCustomer(\'M.ciniki_sapos_invoice.showInvoice();\',M.ciniki_sapos_invoice.invoice.data);'},
                'delete':{'label':'Delete Invoice', 'fn':'M.ciniki_sapos_invoice.deleteInvoice(M.ciniki_sapos_invoice.invoice.invoice_id);'},
                }},
    //          'invoice_notes':{'label':'Notes', 'aside':'left', 'type':'htmlcontent'},
    //          'internal_notes':{'label':'Notes', 'aside':'left', 'type':'htmlcontent'},
            };
        this.invoice.sectionData = function(s) {
            if( s == 'shipitems' ) { return this.data['items']; }
            if( s == 'invoice_notes' || s == 'internal_notes' || s == 'customer_notes' ) { return this.data[s].replace(/\n/g, '<br/>'); }
            if( s == 'details' || s == 'billing' || s == 'shipping' || s == 'work' ) { return this.sections[s].list; }
            return this.data[s];
        };
        this.invoice.listLabel = function(s, i, d) {
            return d.label;
        };
        this.invoice.listValue = function(s, i, d) {
            if( i == 'invoice_number' ) {
                if( this.data.invoice_type == 11 ) {
                    return 'Monthly <span class="subdue">[' + this.data['status_text'] + ']</span>';
                } else if( this.data.invoice_type == 16 ) {
                    return 'Quarterly <span class="subdue">[' + this.data['status_text'] + ']</span>';
                } else if( this.data.invoice_type == 18 ) {
                    return 'Yearly <span class="subdue">[' + this.data['status_text'] + ']</span>';
                } else if( this.data.invoice_type == 90 ) {
                    return this.data[i];
                } 
                return this.data[i] + ' <span class="subdue">[' + this.data['status_text'] + ']</span>';
            }
            if( i == 'receipt_number' ) {
                return this.data[i] + ' <span class="subdue">[' + this.data['donationreceipt_status_text'] + ']</span>';
            }
            return this.data[i];
        };
        this.invoice.listFn = function(s, i, d) {
            if( (s == 'details' || s == 'billing' || s == 'shipping' || s == 'work' )
                && this.rightbuttons['edit'] != null ) {
                return 'M.ciniki_sapos_invoice.editInvoice(\'M.ciniki_sapos_invoice.showInvoice();\',M.ciniki_sapos_invoice.invoice.invoice_id);';
            }
        };
        this.invoice.rowStyle = function(s, i, d) {
            // if shipping enabled
            if( s == 'shipping' && M.modFlagOn('ciniki.sapos', 0x040000) && (this.data.flags&0x02) == 0x02 ) {
                return 'background:' + M.ciniki_sapos_invoice.colours['invoice-drop-ship'] + ';';
            }
            if( s == 'shipitems' && (M.curTenant.modules['ciniki.sapos'].flags&0x40) > 0 ) {
                if( (d.item.flags&0x0300) > 0 ) {
                    return 'background: ' + M.ciniki_sapos_invoice.colours['invoice-item-forced-backordered'] + ';';
                } else if( d.item.required_quantity != null && d.item.required_quantity == 0 ) {
                    return 'background: ' + M.ciniki_sapos_invoice.colours['invoice-item-fulfilled'] + ';';
                } else if( d.item.required_quantity > 0 && d.item.inventory_quantity > 0 && d.item.inventory_quantity < d.item.required_quantity) {
                    return 'background: ' + M.ciniki_sapos_invoice.colours['invoice-item-partial'] + ';';
                } else if( d.item.required_quantity > 0 && d.item.inventory_quantity > 0 && d.item.inventory_reserved != null && d.item.inventory_reserved > 0 && (d.item.inventory_quantity-d.item.inventory_reserved) < d.item.required_quantity) {
                    return 'background: ' + M.ciniki_sapos_invoice.colours['invoice-item-partial'] + ';';
                } else if( d.item.required_quantity > 0 && d.item.inventory_quantity > 0 ) {
                    return 'background: ' + M.ciniki_sapos_invoice.colours['invoice-item-available'] + ';';
                } else if( d.item.required_quantity > 0 && d.item.inventory_quantity == 0 ) {
                    return 'background: ' + M.ciniki_sapos_invoice.colours['invoice-item-backordered'] + ';';
                }
            }
            return '';
        };
    //      this.invoice.cellStyle = function(s, i, j, d) {
    //          if( s == 'items' && j == 1 && d.item.required_quantity > 0 && d.item.required_quantity > d.item.inventory_quantity ) {
    //              return 'background: ' + M.ciniki_sapos_invoice.colours['invoice-item-backordered'] + ';'; 
    //          }
    //          return '';
    //      };
        this.invoice.cellValue = function(s, i, j, d) {
            if( s == 'customer_details' ) {
                switch (j) {
                    case 0: return d.detail.label;
                    case 1: return (d.detail.label == 'Email'?M.linkEmail(d.detail.value):d.detail.value);
                }
            }
            if( s == 'costing' ) {
                switch(j) {
                    case 0: return d.description;
                    case 1: return d.quantity;
                    case 2: return d.cost_display;
                    case 3: return d.price_display;
                    case 4: return d.total_display;
                    case 5: return d.margin_display;
                    case 6: return d.margin_percent_display;
                }
            }
            if( s == 'shipitems' ) {
                if( j == 0 ) {
                    if( d.item.code != null && d.item.code != '' ) {
                        return '<span class="maintext">' + d.item.code + '</span><span class="subtext">' + d.item.description + '</span>' + (d.item.notes!=null&&d.item.notes!=''?'<span class="subsubtext">'+d.item.notes+'</span>':'');
                    }
                    if( d.item.notes != null && d.item.notes != '' ) {
                        return '<span class="maintext">' + d.item.description + '</span><span class="subtext">' + d.item.notes.replace(/\n/g, '<br/>') + '</span>';
                    }
                    return d.item.description;
                }
                if( j == 1 ) {
                    return d.item.quantity;
                }
                if( j == 2 ) {
                    if( M.curTenant.permissions.owners == null
                        && M.curTenant.permissions.employees == null 
                        ) {
                        if( d.item.inventory_reserved != null ) {
                            return (d.item.inventory_quantity - d.item.inventory_reserved);
                        } 
                        return d.item.inventory_quantity;
                    } else {
                        return d.item.inventory_quantity + (d.item.inventory_reserved!=null?' [' + d.item.inventory_reserved + ']':'');
                    }

                }
                if( j == 3 ) {
                    return d.item.required_quantity;
                }
                if( j == 4 ) {
                    return d.item.shipped_quantity;
                }
                if( j == 5 ) {
                    var discount = '';
                    if( d.item.discount_amount != 0) {
                        if( d.item.unit_discount_amount > 0 ) {
    //                          discount += '-' + ((d.item.quantity>0&&d.item.quantity!=1)?(d.item.quantity+'@'):'') + '$' + d.item.unit_discount_amount;
                            discount += '-' + d.item.unit_discount_amount_display + ((d.item.quantity>0&&d.item.quantity!=1)?('x'+d.item.quantity):'');
                        }
                        if( d.item.unit_discount_percentage > 0 ) {
                            if( discount != '' ) { discount += ', '; }
                            discount += '-' + d.item.unit_discount_percentage + '%';
                        }
                    }
                    if( (this.data.flags&0x01) > 0 ) {
    //                      return ((d.item.quantity>0&&d.item.quantity!=1)?(d.item.quantity+' @ '):'') + d.item.unit_discounted_amount_display;
    //                      return d.item.quantity+' @ ' + d.item.unit_discounted_amount_display;
                        return d.item.unit_discounted_amount_display;
                    } else if( discount != '' ) {
    //                      return '<span class="maintext">' + ((d.item.quantity>0&&d.item.quantity!=1)?(d.item.quantity+' @ '):'') + d.item.unit_amount_display + '</span><span class="subtext">' + discount + ' (-' + d.item.discount_amount_display + ')</span>';
    //                      return '<span class="maintext">' + d.item.quantity+' @ ' + d.item.unit_amount_display + '</span><span class="subtext">' + discount + ' (-' + d.item.discount_amount_display + ')</span>';
                        return '<span class="maintext">' + d.item.unit_amount_display + '</span><span class="subtext">' + discount + ' (-' + d.item.discount_amount_display + ')</span>';
                    } else {
    //                      return ((d.item.quantity>0&&d.item.quantity!=1)?(d.item.quantity+' @ '):'') + d.item.unit_amount_display;
    //                      return d.item.quantity + ' @ ' + d.item.unit_amount_display;
                        return d.item.unit_amount_display;
                    }
                }
                if( j == 6 ) {
                    return '<span class="maintext">' + d.item.total_amount_display + '</span><span class="subtext">' + ((d.item.taxtype_name!=null)?d.item.taxtype_name:'') + '</span>';
                }
            }
            if( s == 'items' ) {
                if( j == 0 ) {
                    return '<span class="subdue">' + (parseInt(i) + 1) + '</span>';
                }
                else if( j == 1 ) {
                    if( d.item.code != null && d.item.code != '' ) {
                        return '<span class="maintext">' + d.item.code + ' - ' + d.item.description + '</span>' + (d.item.notes!=null&&d.item.notes!=''?'<span class="subtext">'+d.item.notes.replace(/\n/g, '<br/>')+'</span>':'');
                    }
                    if( d.item.notes != null && d.item.notes != '' ) {
                        return '<span class="maintext">' + d.item.description + '</span><span class="subtext">' + d.item.notes.replace(/\n/g, '<br/>') + '</span>';
                    }
                    return d.item.description;
                }
                else if( j == 2 ) {
                    var discount = '';
                    if( d.item.discount_amount != 0) {
                        if( d.item.unit_discount_amount > 0 ) {
                            discount += '-' + ((d.item.quantity>0&&d.item.quantity!=1)?(d.item.quantity+'@'):'') + '$' + d.item.unit_discount_amount;
                        }
                        if( d.item.unit_discount_percentage > 0 ) {
                            if( discount != '' ) { discount += ', '; }
                            discount += '-' + d.item.unit_discount_percentage + '%';
                        }
                    }
                    if( (this.data.flags&0x01) > 0 ) {
                        return ((d.item.quantity>0&&d.item.quantity!=1)?(d.item.quantity+' @ '):'') + d.item.unit_discounted_amount_display;
                    } else if( discount != '' ) {
                        return '<span class="maintext">' + ((d.item.quantity>0&&d.item.quantity!=1)?(d.item.quantity+' @ '):'') + d.item.unit_amount_display + '</span><span class="subtext">' + discount + ' (-' + d.item.discount_amount_display + ')</span>';
                    } else {
                        return ((d.item.quantity>0&&d.item.quantity!=1)?(d.item.quantity+' @ '):'') + d.item.unit_amount_display;
                    }
                }
                else if( j == 3 ) {
                    return '<span class="maintext">' + d.item.total_amount_display + '</span><span class="subtext">' + ((d.item.taxtype_name!=null)?d.item.taxtype_name:'') + '</span>';
                }
            }
            if( s == 'tallies' ) {
                switch(j) {
                    case 0: return d.tally.description;
                    case 1: return d.tally.amount;
                }
            }
            if( s == 'transactions' ) {
                switch(j) {
                    case 0: return d.transaction.transaction_type_text + ((d.transaction.source_text!=null&&d.transaction.source_text!='')?(' - ' + d.transaction.source_text):'');
                    case 1: return d.transaction.transaction_date;
                    case 2: return ((d.transaction.transaction_type==60)?'-':'')+d.transaction.customer_amount;
    //                  case 3: return d.transaction.transaction_fees;
    //                  case 4: return d.transaction.tenant_amount;
                }
            }
            if( s == 'shipments' ) {
                switch(j) {
                    case 0: return d.shipment.shipment_number;
                    case 1: return d.shipment.pack_date;
                    case 2: return d.shipment.ship_date;
                    case 3: return d.shipment.status_text;
                }
            }
            if( s == 'messages' ) {
                switch(j) {
                    case 0: return '<span class="maintext">' + d.message.status_text + '</span><span class="subtext">' + d.message.date_sent + '</span>';
                    case 1: return '<span class="maintext">' + d.message.customer_email + '</span><span class="subtext">' + d.message.subject + '</span>';
                }
            }
        };
        this.invoice.footerValue = function(s, i, j, d) {
            if( s == 'costing' ) {
                switch(i) {
                    case 0: return '';
                    case 1: return '';
                    case 2: return this.data.costing_totals.cost;
                    case 3: return '';
                    case 4: return this.data.costing_totals.total;
                    case 5: return this.data.costing_totals.margin;
                    case 6: return this.data.costing_totals.margin_percent;
                }
            }
            return null;
        }
    //      this.invoice.cellClass = function(s, i, j, d) {
    //          if( s == 'items' && j >= 2) { return 'alignright'; }
    //          if( s == 'tallies' ) { return 'alignright'; }
    //          if( s == 'transactions' ) { return 'alignright'; }
    //          return '';
    //      };
        this.invoice.rowFn = function(s, i, d) {
            if( s == 'customer_details' ) { return ''; }
            if( d != null && d.item != null && s == 'shipitems' && M.ciniki_sapos_invoice.invoice.data.status < 50 ) {
                return 'M.ciniki_sapos_invoice.item.open(\'M.ciniki_sapos_invoice.showInvoice();\',\'' + d.item.id + '\');';
            }
            if( s == 'costing' ) {
                return 'M.ciniki_sapos_invoice.costing.open(\'M.ciniki_sapos_invoice.showInvoice();\',\'' + d.id + '\',M.ciniki_sapos_invoice.invoice.invoice_id);';
            }
            if( s == 'items' && (M.ciniki_sapos_invoice.invoice.data.status < 45
                || (M.curTenant.sapos.settings['rules-invoice-paid-change-items'] != null && M.curTenant.sapos.settings['rules-invoice-paid-change-items'] == 'yes'))
                ) {
                if( d != null && d.item != null && d.item.object == 'ciniki.fatt.offeringregistration' ) {
                    return 'M.startApp(\'ciniki.fatt.sapos\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'item_object\':\'' + d.item.object + '\',\'item_object_id\':\'' + d.item.object_id + '\',\'source\':\'invoice\'});';
                }
                if( d != null && d.item != null && d.item.object == 'ciniki.courses.offering_registration' ) {
                    return 'M.startApp(\'ciniki.courses.sapos\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'item_object\':\'' + d.item.object + '\',\'item_object_id\':\'' + d.item.object_id + '\',\'source\':\'invoice\'});';
                }
                if( d != null && d.item != null && d.item.object == 'ciniki.musicfestivals.registration' ) {
                    return 'M.startApp(\'ciniki.musicfestivals.main\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'item_object\':\'' + d.item.object + '\',\'item_object_id\':\'' + d.item.object_id + '\',\'source\':\'invoice\'});';
                }
                if( d != null && d.item != null && d.item.object == 'ciniki.writingfestivals.registration' ) {
                    return 'M.startApp(\'ciniki.writingfestivals.main\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'item_object\':\'' + d.item.object + '\',\'item_object_id\':\'' + d.item.object_id + '\',\'source\':\'invoice\'});';
                }
                if( d != null && d.item != null ) {
                    return 'M.ciniki_sapos_invoice.item.open(\'M.ciniki_sapos_invoice.showInvoice();\',\'' + d.item.id + '\');';
                }
            }
            if( s == 'tallies' ) {
                return '';
            }
            if( s == 'transactions' ) {
                if( d != null && d.transaction != null && d.transaction.id > 0 ) {
                    return 'M.ciniki_sapos_invoice.transaction.open(\'M.ciniki_sapos_invoice.showInvoice();\',\'' + d.transaction.id + '\',0);';
                } 
                return '';
    //              return 'M.startApp(\'ciniki.sapos.transactions\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'transaction_id\':\'' + d.transaction.id + '\'});';
            }
            if( d != null && d.shipment != null && s == 'shipments' ) {
                return 'M.startApp(\'ciniki.sapos.shipment\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'shipment_id\':\'' + d.shipment.id + '\'});';
            }
            if( s == 'messages' ) {
                return 'M.startApp(\'ciniki.mail.main\',null,\'M.ciniki_sapos_invoice.showInvoice();\',\'mc\',{\'message_id\':\'' + d.message.id + '\'});';
            }
            return '';
        };
    //      this.invoice.footerValue = function(s, i, j) {
    //          if( s == 'items' ) {
    //              switch(j) {
    //                  case 0: return 'Totals';
    //                  case 1: return this.data.total_quantity;
    //              }
    //          }
    //          return null;
    //      };
        this.invoice.prevButtonFn = function() {
            if( this.prevnext.prev_id > 0 ) {
                return 'M.ciniki_sapos_invoice.showInvoice(null,\'' + this.prevnext.prev_id + '\');'
            }
        };
        this.invoice.nextButtonFn = function() {
            if( this.prevnext.next_id > 0 ) {
                return 'M.ciniki_sapos_invoice.showInvoice(null,\'' + this.prevnext.next_id + '\');'
            }
        };
    //      this.invoice.addButton('edit', 'Edit', 'M.ciniki_sapos_invoice.editInvoice(\'M.ciniki_sapos_invoice.showInvoice();\',M.ciniki_sapos_invoice.invoice.invoice_id);');
    //      this.invoice.addButton('add', 'Invoice', 'M.ciniki_sapos_invoice.createInvoice(M.ciniki_sapos_invoice.invoice.cb,0,null);');
        this.invoice.addButton('next', 'Next');
        this.invoice.addClose('Back');
        this.invoice.addLeftButton('prev', 'Prev');


        //
        // The edit invoice panel
        //
        this.edit = new M.panel('Invoice',
            'ciniki_sapos_invoice', 'edit',
            'mc', 'medium mediumaside', 'sectioned', 'ciniki.sapos.invoice.edit');
        this.edit.invoice_id = 0;
        this.edit.data = {};
        this.edit.sections = {
            'details':{'label':'', 'aside':'yes', 'fields':{
                'invoice_type':{'label':'Type', 'active':'yes', 'type':'toggle', 'default':'invoice', 'toggles':M.ciniki_sapos_invoice.invoiceTypes, 'fn':'M.ciniki_sapos_invoice.edit.updateForm();'},
                'invoice_number':{'label':'Invoice #', 'type':'text', 'size':'small'},
                'po_number':{'label':'PO #', 'autofocus':'yes', 'type':'text', 'size':'medium'},
//                'receipt_number':{'label':'Receipt #', 'type':'text', 'size':'medium',
//                    'active':function() { return M.modFlagSet('ciniki.sapos', 0x02000000); },
//                    },
                'work_type':{'label':'Work Type', 'type':'text', 
                    'visible':function() { return M.modFlagSet('ciniki.sapos', 0x020000); },
                    },
                'status':{'label':'Status', 'type':'select', 'options':M.ciniki_sapos_invoice.invoiceStatuses},
                'payment_status':{'label':'Payment', 'active':'yes', 'type':'select', 'options':M.ciniki_sapos_invoice.paymentStatuses},
                'shipping_status':{'label':'Shipping', 'visible':'yes', 'type':'select', 'options':M.ciniki_sapos_invoice.shippingStatuses},
                'manufacturing_status':{'label':'Manufacturing', 'visible':'yes', 'type':'select', 'options':M.ciniki_sapos_invoice.manufacturingStatuses},
                'donationreceipt_status':{'label':'Donation Receipt', 'active':'yes', 'type':'select', 
                    'active':function() { M.ciniki_sapos_invoice.edit.data.donation != null && M.ciniki_sapos_invoice.edit.data.donation == 'yes' ? 'yes' : 'no'},
                    'options':M.ciniki_sapos_invoice.donationreceiptStatuses},
                'preorder_status':{'label':'Pre-Order Status', 'type':'select', 
                    'visible':function() { return 'no'; return M.modFlagSet('ciniki.sapos', 0x400000); },
                    'options':M.ciniki_sapos_invoice.preorderStatuses},
                'invoice_date':{'label':'Date', 'type':'text', 'size':'medium', 'type':'date'},
                'due_date':{'label':'Due Date', 'type':'text', 'size':'medium', 'type':'date'},
                'flags':{'label':'Options', 'type':'flags', 'flags':this.invoiceFlags},
                'tax_location_id':{'label':'Tax Location', 'active':'no', 'type':'select', 'options':{}},
                }},
            '_customer_notes':{'label':'Customer Notes', 'aside':'yes', 'fields':{
                'customer_notes':{'label':'', 'hidelabel':'yes', 'type':'textarea', 'size':'small'},
                }},
            '_internal_notes':{'label':'Internal Notes', 'aside':'yes', 'fields':{
                'internal_notes':{'label':'', 'hidelabel':'yes', 'type':'textarea', 'size':'small'},
                }},
            'shipping':{'label':'Shipping Address', 'active':'no', 'fields':{
                'flags_2':{'label':'Drop Ship', 'active':'no', 'type':'flagtoggle', 'field':'flags', 'bit':0x02, 'default':'off'},
                'shipping_name':{'label':'Name', 'type':'text'},
                'shipping_address1':{'label':'Street', 'type':'text'},
                'shipping_address2':{'label':'', 'type':'text'},
                'shipping_city':{'label':'City', 'type':'text'},
                'shipping_province':{'label':'Province/State', 'type':'text'},
                'shipping_postal':{'label':'Postal/Zip', 'type':'text'},
                'shipping_country':{'label':'Country', 'type':'text'},
                'shipping_phone':{'label':'Phone', 'type':'text', 'hint':'Helpful for deliveries'},
                }},
            'billing':{'label':'Billing Address', 'fields':{
                'billing_name':{'label':'Name', 'type':'text'},
                'billing_address1':{'label':'Street', 'type':'text'},
                'billing_address2':{'label':'', 'type':'text'},
                'billing_city':{'label':'City', 'type':'text'},
                'billing_province':{'label':'Province/State', 'type':'text'},
                'billing_postal':{'label':'Postal/Zip', 'type':'text'},
                'billing_country':{'label':'Country', 'type':'text'},
                }},
            'work':{'label':'Work Location', 'fields':{
                'work_address1':{'label':'Street', 'type':'text'},
                'work_address2':{'label':'', 'type':'text'},
                'work_city':{'label':'City', 'type':'text'},
                'work_province':{'label':'Province/State', 'type':'text'},
                'work_postal':{'label':'Postal/Zip', 'type':'text'},
                'work_country':{'label':'Country', 'type':'text'},
                }},
            '_buttons':{'label':'', 'buttons':{
                'save':{'label':'Save', 'fn':'M.ciniki_sapos_invoice.saveInvoice();'},
                }},
        };
        this.edit.fieldValue = function(s, i, d) {
            return this.data[i];
        };
        this.edit.fieldHistoryArgs = function(s, i) {
            return {'method':'ciniki.sapos.history', 'args':{'tnid':M.curTenantID,
                'object':'ciniki.sapos.invoice', 'object_id':this.invoice_id, 'field':i}};
        };
        this.edit.updateForm = function() {
            var t = this.formFieldValue(this.sections.details.fields.invoice_type, 'invoice_type');
            var e_po = M.gE(this.panelUID + '_po_number');
            var e_is = M.gE(this.panelUID + '_status');
            var e_ps = M.gE(this.panelUID + '_payment_status');
            var e_ss = M.gE(this.panelUID + '_shipping_status');
            var e_ms = M.gE(this.panelUID + '_manufacturing_status');
            var e_dd = M.gE(this.panelUID + '_due_date');
            if( t == '90' ) {
                if( e_po != null ) { e_po.parentNode.parentNode.style.display = 'none'; }
                if( e_is != null ) { e_is.parentNode.parentNode.style.display = 'none'; }
                if( e_ps != null ) { e_ps.parentNode.parentNode.style.display = 'none'; }
                if( e_ss != null ) { e_ss.parentNode.parentNode.style.display = 'none'; }
                if( e_ms != null ) { e_ms.parentNode.parentNode.style.display = 'none'; }
                if( e_dd != null ) { e_dd.parentNode.parentNode.style.display = 'none'; }
                this.sections.details.fields.po_number.visible = 'no';
                this.sections.details.fields.status.visible = 'no';
                this.sections.details.fields.payment_status.visible = 'no';
                this.sections.details.fields.shipping_status.visible = 'no';
                this.sections.details.fields.manufacturing_status.visible = 'no';
                this.sections.details.fields.due_date.visible = 'no';
            } else {
                this.sections.details.fields.po_number.visible = 'yes';
                this.sections.details.fields.status.visible = 'yes';
                this.sections.details.fields.payment_status.visible = ((M.curTenant.modules['ciniki.sapos'].flags&0x40800200)>0||this.data.payment_status>0)?'yes':'no';
                if( t == '10' || t == 10 ) {
                    this.sections.details.fields.status.options = M.ciniki_sapos_invoice.invoiceStatuses;
                } else if( t == '20' ) {
                    this.sections.details.fields.status.options = M.ciniki_sapos_invoice.orderStatuses;
                }
                this.sections.details.fields.shipping_status.visible = ((M.curTenant.modules['ciniki.sapos'].flags&0x400040)>0||this.data.shipping_status>0||this.data.preorder_status>0)?'yes':'no';
                this.sections.details.fields.manufacturing_status.visible = ((M.curTenant.modules['ciniki.sapos'].flags&0x80)>0||this.data.manufacturing_status>0)?'yes':'no';
                this.sections.details.fields.due_date.visible = 'yes';
                if( e_po != null && this.sections.details.fields.po_number.visible == 'yes' ) {
                    e_po.parentNode.parentNode.style.display = 'table-row';
                }
                if( e_is != null && this.sections.details.fields.status.visible == 'yes' ) {
                    e_is.parentNode.parentNode.style.display = 'table-row';
                }
                if( e_ps != null && this.sections.details.fields.payment_status.visible == 'yes' ) {
                    e_ps.parentNode.parentNode.style.display = 'table-row';
                }
                if( e_ss != null && this.sections.details.fields.shipping_status.visible == 'yes' ) {
                    e_ss.parentNode.parentNode.style.display = 'table-row';
                }
                if( e_ms != null && this.sections.details.fields.manufacturing_status.visible == 'yes' ) {
                    e_ms.parentNode.parentNode.style.display = 'table-row';
                }
                if( e_dd != null && this.sections.details.fields.due_date.visible == 'yes' ) {
                    e_dd.parentNode.parentNode.style.display = 'table-row';
                }
                var v = this.formValue('status');
                this.refreshFormField('details', 'status');
                this.setFieldValue('status', v);

                // Change status if switching from cart to invoice
                if( this.data.invoice_type == 20 && (t == '10' || t == 10) ) {
                    if( (e_ps.value == '10' || e_ps.value == '20' || e_ps.value == '40') ) {
                        this.setFieldValue('status', '40');
                    } else if( (e_ps.value == '50') ) {
                        this.setFieldValue('status', '50');
                    } else if( (e_ps.value == '55') ) {
                        this.setFieldValue('status', '55');
                    } else if( (e_ps.value == '60') ) {
                        this.setFieldValue('status', '60');
                    }
                } 

            }
            return true;
        };
        this.edit.addButton('save', 'Save', 'M.ciniki_sapos_invoice.saveInvoice();');
        this.edit.addClose('Cancel');

        //
        // The item add/edit panel
        //
        this.item = new M.panel('Invoice Item',
            'ciniki_sapos_invoice', 'item',
            'mc', 'medium', 'sectioned', 'ciniki.sapos.invoice.item');
        this.item.item_id = 0;
        this.item.object = '';
        this.item.object_id = 0;
        this.item.price_id = 0;
        this.item.data = {};
        this.item.liveSearchRN = 0;
        this.item.search_timer = null;
        this.item.search_section = '';
        this.item.search_field = '';
        this.item.search_value = '';
        this.item.sections = {
            'details':{'label':'', 'fields':{
                'code':{'label':'Code', 'type':'text', 'livesearch':'yes', 
                    'livesearchcols':3,
                    },
                'description':{'label':'Description', 'type':'text', 'livesearch':'yes', 
                    'livesearchcols':3,
                    },
    //              'description':{'label':'Description', 'type':'text', 'livesearch':'yes'},
                'quantity':{'label':'Quantity', 'type':'text', 'size':'small',
                    'visible':function() { return (M.ciniki_sapos_invoice.item.data.flags&0x08) == 0 ? 'yes' : 'no';},
                    },
                'unit_amount':{'label':'Price', 'type':'text', 'size':'small'},
                'unit_discount_amount':{'label':'Discount Amount', 'type':'text', 'size':'small'},
                'unit_discount_percentage':{'label':'Discount %', 'type':'text', 'size':'small'},
                'flags1':{'label':'Donation', 'type':'flagtoggle', 'field':'flags', 'bit':0x8000, 'default':'off', 
                    'visible':'yes',
//                    'active':function() { return M.modFlagSet('ciniki.sapos', 0x02000000); },
//                    'on_fields':[],
//                    'onchange':'M.ciniki_sapos_invoice.item.donationToggle',
                    },
                'unit_donation_amount':{'label':'Donation Portion', 'type':'text', 'size':'small', 'visible':'no'},
                'subcategory':{'label':'Donation Category', 'type':'text', 'visible':'no'},
                'taxtype_id':{'label':'Taxes', 'type':'select', 'options':{}},
                'force_backorder':{'label':'Backorder', 'active':'no', 'type':'toggle', 'default':'no', 'toggles':{'no':'No', 'yes':'Yes'}},
                }},
            '_notes':{'label':'Notes', 'fields':{
                'notes':{'label':'', 'hidelabel':'yes', 'type':'textarea', 'size':'medium'},
                }},
            '_buttons':{'label':'', 'buttons':{
                'save':{'label':'Save', 'fn':'M.ciniki_sapos_invoice.saveItem();'},
                'delete':{'label':'Delete', 'fn':'M.ciniki_sapos_invoice.deleteItem(M.ciniki_sapos_invoice.item.item_id);'},
                }},
            };
        this.item.liveSearchCb = function(s, i, v) {
            this.liveSearchRN++;
            var sN = this.liveSearchRN;
            if( i == 'code' || i == 'description' ) {
                M.api.getJSONBgCb('ciniki.sapos.invoiceItemSearch', {'tnid':M.curTenantID,
                    'field':i, 'invoice_id':M.ciniki_sapos_invoice.invoice.invoice_id, 'start_needle':v, 'limit':15}, function(rsp) {
                        if( sN == M.ciniki_sapos_invoice.item.liveSearchRN ) {
                            M.ciniki_sapos_invoice.item.liveSearchShow(s,i,M.gE(M.ciniki_sapos_invoice.item.panelUID + '_' + i), rsp.items);
                        }
                    });
            }
        };
        this.item.liveSearchResultClass = function(s,f,i,j,d) {
            if( d.item.price_description != null && d.item.price_description != '' 
                && this.sections[s].fields[f].livesearchcols-j == 1 ) {
                return 'multiline';
            }
            return 'multiline';
        };
/*        this.item.donationToggle = function() {
            if( M.modFlagOn('ciniki.sapos', 0x04000000) ) {
                var v = this.formValue('flags1');
                if( v == 'on' ) {
                    this.showHideFormField('details', 'unit_donation_amount');
                } else {
                    this.showHideFormField('details', 'unit_donation_amount');    
                }
            }
            if( M.modFlagOn('ciniki.sapos', 0x08000000) ) {
                this.showHideFormField('details', 'subcategory');
            }
        } */
        this.item.liveSearchResultValue = function(s,f,i,j,d) {
            if( j == 0 ) {
                var mt = d.item.description;
                if( (f == 'code' || f == 'description') && d.item != null ) { 
                    if( d.item.code != null && d.item.code != '' ) {
                        mt = d.item.code + ' - ' + d.item.description;
                    }
                }
                if( M.curTenant.sapos.settings != null && M.curTenant.sapos.settings['quote-notes-product-synopsis'] == 'yes' ) {
                    d.item.notes = d.item.synopsis;
                }
                if( d.item.notes != '' ) {
                    return '<span class="maintext">' + mt + '</span><span class="subtext">' + d.item.notes + '</span>';
                }
                return mt;
            }
            if( j == 1 && this.sections[s].fields[f].livesearchcols == 3 ) {
                if( d.item.available_display != null && d.item.available_display != '' ) { return d.item.available_display; }
                if( d.item.registrations_available != null ) { return d.item.registrations_available; }
                if( d.item.inventory_available != null ) { return d.item.inventory_available; }
            }
            if( this.sections[s].fields[f].livesearchcols-j == 1 ) {
                if( d.item.price_description != null && d.item.price_description != '' ) {
                    return '<span class="maintext">' + d.item.unit_amount + '</span><span class="subtext">' + d.item.price_description + '</span>';
                }
                return d.item.unit_amount;
            }
            return '';
        };
        this.item.liveSearchResultRowStyle = function(s,f,i,d) {
            if( d.item.inventory_available <= 0 ) {
                return 'background: ' + M.ciniki_sapos_invoice.colours['invoice-item-backordered'] + ';';
            }
            return '';
        };
        this.item.liveSearchResultRowFn = function(s,f,i,j,d) {
            if( (f == 'code' || f == 'description') && d.item != null ) {
                return 'M.ciniki_sapos_invoice.item.updateFromSearch(\'' + s + '\',\'' + f + '\',\'' + d.item.object + '\',\'' + d.item.object_id + '\',\'' + escape(d.item.code!=null?d.item.code:'') + '\',\'' + escape(d.item.description) + '\',\'' + d.item.quantity + '\',\'' + escape(d.item.unit_amount) + '\',\'' + escape(d.item.unit_discount_amount) + '\',\'' + escape(d.item.unit_discount_percentage) + '\',\'' + escape(d.item.unit_donation_amount) + '\',\'' + d.item.taxtype_id + '\',\'' + d.item.price_id + '\',\'' + d.item.flags + '\',\'' + escape(d.item.notes) + '\');';
            }
        };
        this.item.updateFromSearch = function(s, fid, o, oid, c, d, q, u, uda, udp, udo, t, pid, flags, n) {
            this.object = o;
            this.object_id = oid;
            if( this.sections.details.fields.code.active == 'yes' ) {
                this.setFieldValue('code', unescape(c));
            }
            this.setFieldValue('description', unescape(d));
            // Only update quantity if nothing specified yet
            if( this.formFieldValue(this.sections.details.fields.quantity, 'quantity') == '' ) {
                this.setFieldValue('quantity', q);
            }
            this.setFieldValue('unit_amount', unescape(u));
            this.setFieldValue('unit_discount_amount', unescape(uda));
            this.setFieldValue('unit_discount_percentage', unescape(udp));
            if( M.modFlagOn('ciniki.sapos', 0x04000000) ) {
                if( udo != null && udo != 'undefined' ) {
                    this.setFieldValue('unit_donation_amount', unescape(udo));
                } else {
                    this.setFieldValue('unit_donation_amount', '');
                }
            }
            if( M.curTenant.modules['ciniki.taxes'] != null ) {
                this.setFieldValue('taxtype_id', t);
            }
            this.price_id = pid;
            if( M.modFlagOn('ciniki.sapos', 0x02000000) ) {
                this.setFieldValue('flags1', flags);
            }

            if( (flags&0x0800) == 0x0800 ) {    
                this.setFieldValue('flags1', flags);
            } else if( (flags&0x8000) == 0x8000 ) {    
                this.setFieldValue('flags1', flags);
            }
//            this.data.flags = flags;
            this.showHideFormField('details', 'quantity');
            this.setFieldValue('notes', unescape(n));
            this.removeLiveSearch(s, fid);
/*            if( M.modFlagOn('ciniki.sapos', 0x08000000) && (flags&0x80000000) == 0x80000000 ) {
                this.sections.details.fields.subcategory.visible = 'yes';
            }
            this.showHideFormField('details', 'subcategory'); */
//            this.donationToggle();
            this.updateDonation();
        };
        this.item.fieldValue = function(s, i, d) {
            if( this.data != null && this.data[i] != null ) { return this.data[i]; }
            return '';
        };
        this.item.fieldHistoryArgs = function(s, i) {
            return {'method':'ciniki.sapos.history', 'args':{'tnid':M.curTenantID,
                'object':'ciniki.sapos.invoice_item', 'object_id':this.item_id, 'field':i}};
        };
        this.item.updateDonation = function() {
            if( this.object == 'ciniki.sponsors.package' ) {
                this.sections.details.fields.flags1.visible = 'hidden';
            } else {
                this.sections.details.fields.flags1.visible = 'yes';
            }
            var f = this.formValue('flags1');
            this.sections.details.fields.unit_donation_amount.visible = 'no';
            if( (f&0x8800) == 0x0800 ) {
                this.sections.details.fields.unit_donation_amount.visible = 'yes';
            }
            if( M.modFlagOn('ciniki.sapos', 0x08000000) ) {
                if( M.modFlagOn('ciniki.sapos', 0x04000000) && (f&0x8800) > 0 ) {
                    this.sections.details.fields.subcategory.visible = 'yes';
                } else if( f == 'on' ) {
                    this.sections.details.fields.subcategory.visible = 'yes';
                } else {
                    this.sections.details.fields.subcategory.visible = 'no';
                }
            } else {
                this.sections.details.fields.subcategory.visible = 'no';
            }
            if( this.sections.details.fields.flags1.active == 'yes' ) {
                this.showHideFormField('details', 'flags1');
            }
            this.showHideFormField('details', 'subcategory');
            this.showHideFormField('details', 'unit_donation_amount');
        }
        this.item.open = function(cb, iid, inid) {
            if( iid != null ) { this.item_id = iid; }
            if( inid != null ) { this.invoice_id = inid; }
            if( this.item_id > 0 ) {
                this.sections._buttons.buttons.delete.visible = 'yes';
                M.api.getJSONCb('ciniki.sapos.invoiceItemGet', {'tnid':M.curTenantID,
                    'item_id':this.item_id, 'taxtypes':'yes'}, function(rsp) {
                        if( rsp.stat != 'ok' ) {
                            M.api.err(rsp);
                            return false;
                        }
                        var p = M.ciniki_sapos_invoice.item;
                        p.data = rsp.item;
                        p.price_id = rsp.item.price_id;
                        p.object = rsp.item.object;
                        p.object_id = rsp.item.object_id;
                        if( (rsp.item.flags&0x40) > 0 ) {
                            p.sections.details.fields.force_backorder.active = 'yes';
                            p.data.force_backorder = ((rsp.item.flags&0x0200)>0?'yes':'no');
                        } else {
                            p.sections.details.fields.force_backorder.active = 'no';
                        }
                        // Removed on Jun 19, 2023, implemented better way to handle partial donations
/*                        p.sections.details.fields.flags1.on_fields = [];
                        p.sections.details.fields.unit_donation_amount.visible = 'no';
                        p.sections.details.fields.subcategory.visible = 'no';
                        if( M.modFlagOn('ciniki.sapos', 0x0c000000) ) {
                            p.sections.details.fields.flags1.on_fields = ['unit_donation_amount', 'subcategory'];
                        } else if( M.modFlagOn('ciniki.sapos', 0x04000000) ) {
                            p.sections.details.fields.flags1.on_fields = ['unit_donation_amount'];
                        } else if( M.modFlagOn('ciniki.sapos', 0x08000000) ) {
                            p.sections.details.fields.flags1.on_fields = ['subcategory'];
                        } 
                        if( M.modFlagOn('ciniki.sapos', 0x04000000) && (rsp.item.flags&0x8000) == 0x8000 ) {
                            p.sections.details.fields.unit_donation_amount.visible = 'yes';
                        }
                        if( M.modFlagOn('ciniki.sapos', 0x08000000) && (rsp.item.flags&0x8000) == 0x8000 ) {
                            p.sections.details.fields.subcategory.visible = 'yes';
                        } */
    //                  if( rsp.taxtypes != null ) {
    //                      p.sections.details.fields.taxtype_id.active = 'yes';
    //                      p.sections.details.fields.taxtype_id.type=((rsp.taxtypes.length>4)?'select':'toggle');
    //                      p.sections.details.fields.taxtype_id.options = {'0':'No Tax'};
    //                      for(i in rsp.taxtypes) {
    //                          p.sections.details.fields.taxtype_id.options[rsp.taxtypes[i].type.id] = rsp.taxtypes[i].type.name + ((rsp.taxtypes[i].type.rates==''||rsp.taxtypes[i].type.rates==null)?', No Taxes':', ' + rsp.taxtypes[i].type.rates);
    //                      }
    //                      p.sections.details.fields.taxtype_id.toggles=p.sections.details.fields.taxtype_id.options;
    //                  } else {
    //                      p.sections.details.fields.taxtype_id.active = 'no';
    //                  }
                        p.refresh();
                        p.show(cb);
                        p.updateDonation();
                    });
            } else {
                var p = M.ciniki_sapos_invoice.item;
                p.reset();
                p.object = '';
                p.object_id = 0;
                p.price_id = 0;
                p.sections._buttons.buttons.delete.visible = 'no';
                p.sections.details.fields.force_backorder.active = 'no';
/*                p.sections.details.fields.flags1.on_fields = [];
                p.sections.details.fields.unit_donation_amount.visible = 'no';
                p.sections.details.fields.subcategory.visible = 'no';
                if( M.modFlagOn('ciniki.sapos', 0x0c000000) ) {
                    p.sections.details.fields.flags1.on_fields = ['unit_donation_amount', 'subcategory'];
                } else if( M.modFlagOn('ciniki.sapos', 0x04000000) ) {
                    p.sections.details.fields.flags1.on_fields = ['unit_donation_amount'];
                } else if( M.modFlagOn('ciniki.sapos', 0x08000000) ) {
                    p.sections.details.fields.flags1.on_fields = ['subcategory'];
                }  */
    //          if( M.curTenant.modules['ciniki.taxes'] != null ) {
    //              M.api.getJSONCb('ciniki.taxes.typeList', {'tnid':M.curTenantID}, function(rsp) {
    //                  if( rsp.stat != 'ok' ) {
    //                      M.api.err(rsp);
    //                      return false;
    //                  }
    //                  p.sections.details.fields.taxtype_id.active = 'yes';
    //                  p.sections.details.fields.taxtype_id.options = {'0':'No Tax'};
    //                  for(i in rsp.active) {
    //                      p.sections.details.fields.taxtype_id.options[rsp.active[i].type.id] = rsp.active[i].type.name + ((rsp.active[i].type.rates==''||rsp.active[i].type.rates==null)?', No Taxes':', ' + rsp.active[i].type.rates);
    //                  }
    //                  p.refresh();
    //                  p.show(cb);
    //              });
    //          } else {
                    p.data = {
                        'force_backorder':'no',
                        'quantity':1,
                        };
    //              p.sections.details.fields.taxtype_id.active = 'no';
                    p.refresh();
                    p.show(cb);
                    p.updateDonation();
    //          }
            }
        }
        this.item.addButton('save', 'Save', 'M.ciniki_sapos_invoice.saveItem();');
        this.item.addClose('Cancel');
    }

    //
    // The edit invoice panel
    //
    this.email = new M.panel('Email Invoice',
        'ciniki_sapos_invoice', 'email',
        'mc', 'large', 'sectioned', 'ciniki.sapos.invoice.email');
    this.email.invoice_id = 0;
    this.email.template_id = 0;
    this.email.data = {};
    this.email.sections = {
        'email_templates':{'label':'Templates', 'type':'simplegrid', 'num_cols':1, 'aside':'yes', 
            'visible':'no',
            'noData':'No Templates',
            },
        '_subject':{'label':'', 'fields':{
            'subject':{'label':'Subject', 'type':'text', 'history':'no'},
            }},
        '_htmlmsg':{'label':'Message', 'fields':{
            'htmlmsg':{'label':'', 'hidelabel':'yes', 'type':'htmlarea', 'size':'large', 'history':'no'},
            }},
        '_attach':{'label':'', 'fields':{
            'attach':{'label':'Attach', 'type':'toggle', 'default':'invoice-donationreceipt', 'toggles':[]},
            }},
        '_buttons':{'label':'', 'buttons':{
            'send':{'label':'Send', 'fn':'M.ciniki_sapos_invoice.email.send();'},
            }},
    };
    this.email.fieldValue = function(s, i, d) {
        return this.data[i];
    };
    this.email.cellValue = function(s, i, j, d) {
        return d.name;
    }
    this.email.rowFn = function(s, i, d) {
        return 'M.ciniki_sapos_invoice.email.chooseTemplate(\'' + d.id + '\');';
    }
    this.email.chooseTemplate = function(t) {
        this.template_id = t;
        M.api.getJSONCb('ciniki.sapos.emailTemplateGenerate', {'tnid':M.curTenantID,
            'invoice_id':this.invoice_id,
            'template_id':this.template_id}, function(rsp) {
                if( rsp.stat != 'ok' ) {
                    M.api.err(rsp);
                    return false;
                }
                var p = M.ciniki_sapos_invoice.email;
                p.setFieldValue('subject', rsp.subject);
                p.setFieldValue('htmlmsg', rsp.message);
            });
    }
    this.email.open = function(cb, invoice) {
        this.invoice_id = invoice.id;
        this.data.subject = 'Invoice #' + invoice.invoice_number;
        if( M.curTenant.sapos.settings['invoice-email-message'] != null ) {
            this.data.htmlmsg = M.curTenant.sapos.settings['invoice-email-message'];
        } else {
            this.data.htmlmsg = 'Please find your invoice attached.';
        }
        if( invoice.invoice_type == 20 ) {
            this.data.subject = 'Shopping Cart #' + invoice.invoice_number;
            if( M.curTenant.sapos.settings['cart-email-message'] != null ) {
                this.data.htmlmsg = M.curTenant.sapos.settings['cart-email-message'];
            } 
        } else if( invoice.invoice_type == 30 ) {
            this.data.subject = 'Receipt #' + invoice.invoice_number;
            if( M.curTenant.sapos.settings['pos-email-message'] != null ) {
                this.data.htmlmsg = M.curTenant.sapos.settings['pos-email-message'];
            } 
        } else if( invoice.invoice_type == 40 ) {
            this.data.subject = 'Order #' + invoice.invoice_number;
            if( M.curTenant.sapos.settings['order-email-message'] != null ) {
                this.data.htmlmsg = M.curTenant.sapos.settings['order-email-message'];
            } 
        } else if( invoice.invoice_type == 90 ) {
            this.data.subject = 'Quote #' + invoice.invoice_number;
            if( M.curTenant.sapos.settings['quote-email-message'] != null ) {
                this.data.htmlmsg = M.curTenant.sapos.settings['quote-email-message'];
            } 
        }
        this.sections._attach.fields.attach.toggles = {'invoice':'Invoice'};
        this.sections._attach.fields.attach['default'] = 'invoice';
        if( M.ciniki_sapos_invoice.invoice.data.donationreceipt_status >= 20 ) {
            if( M.modSettingSet('ciniki.sapos','donation-receipt-invoice-include') == 'yes' ) {
                this.sections._attach.fields.attach.toggles = {
                    'invoice-donationreceipt':'Invoice & Donation Receipt',
                    'invoice':'Invoice',
                    'donationreceipt':'Donation Receipt',
                    };
                this.sections._attach.fields.attach['default'] = 'invoice-donationreceipt';
            } else {
                this.sections._attach.fields.attach.toggles = {
                    'invoice':'Invoice',
                    'donationreceipt':'Donation Receipt',
                    };
            }
        }
        if( invoice.email_templates != null ) {
            this.sections.email_templates.visible = 'yes';
            this.size = 'large mediumaside';
            this.data.email_templates = invoice.email_templates;
        } else {
            this.sections.email_templates.visible = 'no';
            this.size = 'large';
        }
        this.refresh();
        this.show(cb);
    };
    this.email.send = function() {
        var subject = this.formFieldValue(this.sections._subject.fields.subject, 'subject');
        var htmlmsg = this.formFieldValue(this.sections._htmlmsg.fields.htmlmsg, 'htmlmsg');
        var attach = this.formFieldValue(this.sections._attach.fields.attach, 'attach');
        if( attach == 'donationreceipt' ) {
            M.api.getJSONCb('ciniki.sapos.donationPDF', {'tnid':M.curTenantID, 
                'invoice_id':this.invoice_id, 'subject':subject, 'htmlmsg':htmlmsg, 'output':'pdf', 'email':'yes'}, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.email.close();
                });
        } else {
            M.api.getJSONCb('ciniki.sapos.invoicePDF', {'tnid':M.curTenantID, 
                'invoice_id':this.invoice_id, 'subject':subject, 'htmlmsg':htmlmsg, 'output':'pdf', 'email':'yes', 'email_attach':attach}, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.email.close();
                });
        }
    };
    this.email.addClose('Cancel');

    //
    // The transaction panel
    //
    this.transaction = new M.panel('Transaction',
        'ciniki_sapos_invoice', 'transaction',
        'mc', 'medium', 'sectioned', 'ciniki.sapos.invoice.transaction');
    this.transaction.transaction_id = 0;
    this.transaction.data = {};
    this.transaction.sections = {
        'details':{'label':'', 'fields':{
            'transaction_type':{'label':'Type', 'type':'toggle', 'default':'20', 
                'toggles':this.transactionTypes,
                },
            'status':{'label':'Status', 'type':'toggle', 'toggles':{'40':'Completed', '60':'Deposited'},
                'visible':function() { return M.modFlagSet('ciniki.sapos', 0x080000); },
                },
            'transaction_date':{'label':'Date', 'type':'text', 'size':'medium'},
            'source':{'label':'Source', 'type':'select', 'options':this.transactionSources,
                'onchange':'M.ciniki_sapos_invoice.transaction.updateForm',
                },
            'customer_amount':{'label':'Customer Amount', 'type':'text', 'size':'small'},
            'transaction_fees':{'label':'Stripe Fees', 'type':'text', 'size':'small'},
            'tenant_amount':{'label':'Business Amount', 'type':'text', 'size':'small'},
            'ref_number':{'label':'Reference #', 'type':'text', 'visible':'no'},
            }},
        '_notes':{'label':'Notes', 'fields':{
            'notes':{'label':'', 'hidelabel':'yes', 'type':'textarea', 'size':'small'},
            }},
        '_buttons':{'label':'', 'buttons':{
            'save':{'label':'Save', 'fn':'M.ciniki_sapos_invoice.transaction.save();'},
            'delete':{'label':'Delete', 
                'visible':function() { return M.ciniki_sapos_invoice.transaction.transaction_id > 0 ? 'yes' : 'no';},
                'fn':'M.ciniki_sapos_invoice.transaction.remove(M.ciniki_sapos_invoice.transaction.transaction_id);',
                },
            }},
    };
    this.transaction.fieldValue = function(s, i, d) {
        if( this.data != null && this.data[i] != null ) { return this.data[i]; }
        return '';
    };
    this.transaction.fieldHistoryArgs = function(s, i) {
        return {'method':'ciniki.sapos.history', 'args':{'tnid':M.curTenantID,
            'object':'ciniki.sapos.transaction', 'object_id':this.transaction_id, 'field':i}};
    };
    this.transaction.updateForm = function() {
        let s = this.formValue('source');
        if( s == 110 ) {
            this.sections.details.fields.ref_number.visible = 'yes';
        } else {
            this.sections.details.fields.ref_number.visible = 'no';
        }
        this.showHideFormField('details', 'ref_number');
    }
    this.transaction.open = function(cb, tid, inid, date, amount) {
        if( tid != null ) { this.transaction_id = tid; }
        if( inid != null ) { this.invoice_id = inid; }
        M.api.getJSONCb('ciniki.sapos.transactionGet', {'tnid':M.curTenantID,
            'invoice_id':this.invoice_id,
            'transaction_id':this.transaction_id}, function(rsp) {
                if( rsp.stat != 'ok' ) {
                    M.api.err(rsp);
                    return false;
                }
                var p = M.ciniki_sapos_invoice.transaction;
                p.data = rsp.transaction;
                if( M.modFlagOn('ciniki.sapos', 0x800000) 
                    || rsp.transaction.transaction_fees > 0
                    ) {
                    p.sections.details.fields.customer_amount.label = 'Customer Amount';
                    p.sections.details.fields.transaction_fees.visible = 'yes';
                    p.sections.details.fields.tenant_amount.visible = 'yes';
                } else {
                    p.sections.details.fields.customer_amount.label = 'Amount';
                    p.sections.details.fields.transaction_fees.visible = 'no';
                    p.sections.details.fields.tenant_amount.visible = 'no';
                }
                if( amount != null && amount != '' ) { 
                    p.data.customer_amount = amount;
                }
                p.refresh();
                p.show(cb);
                p.updateForm();
            });
    }
    this.transaction.save = function() {
        if( this.transaction_id > 0 ) {
            var c = this.serializeForm('no');
            if( c != '' ) {
                M.api.postJSONCb('ciniki.sapos.transactionUpdate', {'tnid':M.curTenantID,
                    'transaction_id':this.transaction_id}, c, function(rsp) {
                        if( rsp.stat != 'ok' ) {
                            M.api.err(rsp);
                            return false;
                        }
                        M.ciniki_sapos_invoice.transaction.close();
                    });
            } else {
                this.close();
            }
        } else {
            var c = this.serializeForm('yes');
            var src = this.formValue('source');
            M.api.postJSONCb('ciniki.sapos.transactionAdd', {'tnid':M.curTenantID,
                'invoice_id':this.invoice_id}, c, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    if( M.curTenant.sapos.settings['transaction-etransfer-email'] != null 
                        && M.curTenant.sapos.settings['transaction-etransfer-email'] == 'yes' 
                        && src == 110
                        ) {
                        // Reload the invoice
                        M.api.getJSONCb('ciniki.sapos.invoiceGet', {'tnid':M.curTenantID,
                            'invoice_id':M.ciniki_sapos_invoice.transaction.invoice_id}, function(rsp) {
                                if( rsp.stat != 'ok' ) {
                                    M.api.err(rsp);
                                    return false;
                                }
                                M.ciniki_sapos_invoice.invoice.data = rsp.invoice;
                                M.ciniki_sapos_invoice.email.open('M.ciniki_sapos_invoice.showInvoice();',M.ciniki_sapos_invoice.invoice.data);
                            });
                    } else {
                        M.ciniki_sapos_invoice.transaction.close();
                    }
                });
        }
    };

    this.transaction.remove = function(tid) {
        if( tid <= 0 ) { return false; }
        M.confirm("Are you sure you want to remove this transaction?",null,function() {
            M.api.getJSONCb('ciniki.sapos.transactionDelete', {'tnid':M.curTenantID,
                'transaction_id':tid}, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.transaction.close();
                });
        });
    };
    this.transaction.addButton('save', 'Save', 'M.ciniki_sapos_invoice.transaction.save();');
    this.transaction.addClose('Cancel');

    //
    // The search for saving seats
    //
    this.addorder = new M.panel('New Order', 'ciniki_sapos_invoice', 'addorder', 'mc', 'medium', 'sectioned', 'ciniki.sapos.invoice.addorder');
    this.addorder.sections = {
        'customer':{'label':'', 'fields':{
            'customer_id':{'label':'Customer', 'type':'fkid', 'livesearch':'yes', 'livesearchcols':1},
            'po_number':{'label':'PO #', 'type':'text', 'size':'medium'},
            'flags_2':{'label':'Drop Ship', 'active':function() { return M.modFlagSet('ciniki.sapos', 0x040000); }, 'type':'flagtoggle', 'field':'flags', 'bit':0x02, 'default':'off', 'on_sections':['address']},
            }},
        'address':{'label':'Drop Ship Address', 'visible':'no', 'fields':{
            'shipping_name':{'label':'Name', 'type':'text'},
            'shipping_address1':{'label':'Street', 'type':'text'},
            'shipping_address2':{'label':'', 'type':'text'},
            'shipping_city':{'label':'City', 'type':'text'},
            'shipping_province':{'label':'Province/State', 'type':'text'},
            'shipping_postal':{'label':'Postal/Zip', 'type':'text'},
            'shipping_country':{'label':'Country', 'type':'text'},
            'shipping_phone':{'label':'Phone', 'required':'yes', 'type':'text', 'hint':'Helpful for deliveries'},
            }},
        'buttons':{'label':'', 'buttons':{
            'add':{'label':'Create Order', 'fn':'M.ciniki_sapos_invoice.addorder.createorder();'},
            }},
    }
    this.addorder.liveSearchCb = function(s, i, value) {
        if( i == 'customer_id' && value != '' ) {
            M.api.getJSONBgCb('ciniki.customers.searchQuick', {'tnid':M.curTenantID, 'start_needle':encodeURIComponent(value), 'limit':'25'}, 
                function(rsp) { 
                    M.ciniki_sapos_invoice.addorder.liveSearchShow(s, i, M.gE(M.ciniki_sapos_invoice.addorder.panelUID + '_' + s), rsp.customers); 
                });
            return true;
        }
    }
    this.addorder.fieldValue = function(s, i, d) {
        return this.data[i];
    }
    this.addorder.liveSearchResultValue = function(s, f, i, j, d) {
        return d.display_name;
    }
    this.addorder.liveSearchResultRowFn = function(s, f, i, j, d) { 
        return 'M.ciniki_sapos_invoice.addorder.updateCustomer(\'' + s + '\',\'' + d.id + '\',\'' + escape(d.display_name) + '\');'; 
    }
    this.addorder.updateCustomer = function(s, id, n) {
        M.gE(this.panelUID + '_customer_id').value = id;
        M.gE(this.panelUID + '_customer_id_fkidstr').value = unescape(n);
        this.removeLiveSearch(s, 'customer_id');
    }
    this.addorder.open = function(cb, cid, n, invoice_type) {
        this.data = {'customer_id':0, 'po_number':'', 'invoice_type':invoice_type};
        if( cid != null ) { this.data.customer_id = cid; }
        if( n != null ) { this.data.customer_id_fkidstr = n; }
        this.refresh();
        this.show(cb);
    }
    this.addorder.createorder = function() {
        var c = this.serializeFormSection('yes', 'customer');
        if( this.formValue('flags_2') == 'on' ) {
            c += this.serializeFormSection('yes', 'address');
        }
        // Create the new invoice, and then display it
        M.api.postJSONCb('ciniki.sapos.invoiceAdd', {'tnid':M.curTenantID, 'invoice_type':this.data.invoice_type}, c, function(rsp) {
            if( rsp.stat != 'ok' ) {
                M.api.err(rsp);
                return false;
            }
            var p = M.ciniki_sapos_invoice.invoice;
            p.invoice_id = rsp.invoice.id;
            M.ciniki_sapos_invoice.showInvoiceFinish(M.ciniki_sapos_invoice.addorder.cb, rsp);
        });
    }
    this.addorder.addClose('Cancel');

    //
    // The panel to edit Invoice Costing
    //
    this.costing = new M.panel('Costing Item', 'ciniki_sapos_invoice', 'costing', 'mc', 'medium', 'sectioned', 'ciniki.sapos.invoice.costing');
    this.costing.data = null;
    this.costing.costing_id = 0;
    this.costing.invoice_id = 0;
    this.costing.liveSearchRN = 0;
    this.costing.nplist = [];
    this.costing.sections = {
        'general':{'label':'', 'fields':{
            'line_number':{'label':'Line Number', 'type':'text'},
            'description':{'label':'Item', 'type':'text', 'livesearch':'yes', 'livesearchcols':3},
            'quantity':{'label':'Quantity', 'type':'text'},
            'cost':{'label':'Cost', 'type':'text'},
            'price':{'label':'Price', 'type':'text'},
            }},
        '_buttons':{'label':'', 'buttons':{
            'save':{'label':'Save', 'fn':'M.ciniki_sapos_invoice.costing.save();'},
            'delete':{'label':'Delete', 
                'visible':function() {return M.ciniki_sapos_invoice.costing.costing_id > 0 ? 'yes' : 'no'; },
                'fn':'M.ciniki_sapos_invoice.costing.remove();'},
            }},
        };
    this.costing.fieldValue = function(s, i, d) { return this.data[i]; }
    this.costing.fieldHistoryArgs = function(s, i) {
        return {'method':'ciniki.sapos.invoiceCostingHistory', 'args':{'tnid':M.curTenantID, 'costing_id':this.costing_id, 'field':i}};
    }
    this.costing.liveSearchCb = function(s, i, v) {
        this.liveSearchRN++;
        var sN = this.liveSearchRN;
        if( i == 'description' ) {
            M.api.getJSONBgCb('ciniki.sapos.invoiceCostingSearch', {'tnid':M.curTenantID,
                'field':i, 'invoice_id':this.invoice_id, 'start_needle':v, 'limit':15}, function(rsp) {
                    if( sN == M.ciniki_sapos_invoice.costing.liveSearchRN ) {
                        M.ciniki_sapos_invoice.costing.liveSearchShow(s,i,M.gE(M.ciniki_sapos_invoice.costing.panelUID + '_' + i), rsp.costings);
                    }
                });
        }
    };
    this.costing.liveSearchResultValue = function(s,f,i,j,d) {
        switch(j) {
            case 0: return d.description;
            case 1: return 'Cost: ' + d.cost;
            case 2: return 'Price: ' + d.price;
        }
        return '';
    };
    this.costing.liveSearchResultRowFn = function(s,f,i,j,d) {
        return 'M.ciniki_sapos_invoice.costing.updateFromSearch(\'' + s + '\',\'' + f + '\',\'' + escape(d.description) + '\',\'' + d.quantity + '\',\'' + escape(d.cost) + '\',\'' + escape(d.price) + '\');';
    };

    this.costing.updateFromSearch = function(s, fid, d,q,c,p) {
        this.setFieldValue('description', unescape(d));
        this.setFieldValue('quantity', q);
        this.setFieldValue('cost', unescape(c));
        this.setFieldValue('price', unescape(p));
        this.removeLiveSearch(s, fid);
    };
    this.costing.open = function(cb, cid, invoice_id) {
        if( cid != null ) { this.costing_id = cid; }
        if( invoice_id != null ) { this.invoice_id = invoice_id; }
        M.api.getJSONCb('ciniki.sapos.invoiceCostingGet', {'tnid':M.curTenantID, 'costing_id':this.costing_id, 'invoice_id':this.invoice_id}, function(rsp) {
            if( rsp.stat != 'ok' ) {
                M.api.err(rsp);
                return false;
            }
            var p = M.ciniki_sapos_invoice.costing;
            p.data = rsp.costing;
            p.refresh();
            p.show(cb);
        });
    }
    this.costing.save = function(cb) {
        if( cb == null ) { cb = 'M.ciniki_sapos_invoice.costing.close();'; }
        if( !this.checkForm() ) { return false; }
        if( this.costing_id > 0 ) {
            var c = this.serializeForm('no');
            if( c != '' ) {
                M.api.postJSONCb('ciniki.sapos.invoiceCostingUpdate', {'tnid':M.curTenantID, 'costing_id':this.costing_id}, c, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    eval(cb);
                });
            } else {
                eval(cb);
            }
        } else {
            var c = this.serializeForm('yes');
            M.api.postJSONCb('ciniki.sapos.invoiceCostingAdd', {'tnid':M.curTenantID, 'invoice_id':this.invoice_id}, c, function(rsp) {
                if( rsp.stat != 'ok' ) {
                    M.api.err(rsp);
                    return false;
                }
                M.ciniki_sapos_invoice.costing.costing_id = rsp.id;
                eval(cb);
            });
        }
    }
    this.costing.remove = function() {
        if( confirm('Are you sure you want to remove invoice cost?') ) {
            M.api.getJSONCb('ciniki.sapos.invoiceCostingDelete', {'tnid':M.curTenantID, 'costing_id':this.costing_id}, function(rsp) {
                if( rsp.stat != 'ok' ) {
                    M.api.err(rsp);
                    return false;
                }
                M.ciniki_sapos_invoice.costing.close();
            });
        }
    }
    this.costing.nextButtonFn = function() {
        if( this.nplist != null && this.nplist.indexOf('' + this.costing_id) < (this.nplist.length - 1) ) {
            return 'M.ciniki_sapos_invoice.costing.save(\'M.ciniki_sapos_invoice.costing.open(null,' + this.nplist[this.nplist.indexOf('' + this.costing_id) + 1] + ');\');';
        }
        return null;
    }
    this.costing.prevButtonFn = function() {
        if( this.nplist != null && this.nplist.indexOf('' + this.costing_id) > 0 ) {
            return 'M.ciniki_sapos_invoice.costing.save(\'M.ciniki_sapos_invoice.costing.open(null,' + this.nplist[this.nplist.indexOf('' + this.costing_id) - 1] + ');\');';
        }
        return null;
    }
    this.costing.addButton('save', 'Save', 'M.ciniki_sapos_invoice.costing.save();');
    this.costing.addClose('Cancel');
    this.costing.addButton('next', 'Next');
    this.costing.addLeftButton('prev', 'Prev');


    //
    // Start the app
    //
    this.start = function(cb, aP, aG) {
        args = {};
        if( aG != null ) { args = eval(aG); }
        var aC = M.createContainer(aP, 'ciniki_sapos_invoice', 'yes');
        if( aC == null ) {
            M.alert('App Error');
            return false;
        }

        //
        // Setup editable fields for owners/employees
        //
        if( M.curTenant.permissions.owners != null
            || M.curTenant.permissions.employees != null
            || (M.userPerms&0x01) > 0 
            ) {
            for(i in this.edit.sections.details.fields) {
                this.edit.sections.details.fields[i].active = 'yes';
            }
            this.edit.sections.billing.active = 'yes';
            this.edit.sections.shipping.active = 'yes';
            this.edit.sections.work.active = 'yes';
            this.edit.sections._customer_notes.active = 'yes';
            this.edit.sections._internal_notes.active = 'yes';
        }

        // Change also in shipment.js
        this.colours = {
            'invoice-drop-ship':'#FFD6D6',
            'invoice-item-available':'#D0FFD0',
            'invoice-item-partial':'#FFFFD0',
            'invoice-item-backordered':'#FFD6D6',
            'invoice-item-forced-backordered':'#FFD6D6',
            'invoice-item-fulfilled':'#E6E6E6',
        };
        for(i in this.colours) {
            if( M.curTenant.sapos.settings['ui-colours-' + i] != null ) {
                this.colours[i] = M.curTenant.sapos.settings['ui-colours-' + i];
            }
        }
        this.invoiceStatuses = {
            '10':'Entered',
            };
        this.orderStatuses = {
            '10':'Incomplete',
            '15':'On Hold',
            };
        this.paymentStatuses = {
            '0':'None Required',
            '10':'Required',
            };
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x80) > 0 ) {
            this.invoiceStatuses['20'] = 'Pending Manufacturing';
            this.orderStatuses['20'] = 'Pending Manufacturing';
        }
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x40000000) > 0 ) {
            this.invoiceStatuses['42'] = 'e-transfer Required';
            this.orderStatuses['42'] = 'e-transfer Required';
            this.paymentStatuses['20'] = 'e-transfer Required';
        }
        // Add cheque required status
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x8000) > 0 ) {
            this.invoiceStatuses['43'] = 'Cheque Required';
            this.orderStatuses['43'] = 'Cheque Required';
            this.paymentStatuses['30'] = 'Cheque Required';
        }
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x40) > 0 ) {
            this.invoiceStatuses['30'] = 'Pending Shipping';
            this.orderStatuses['30'] = 'Pending Shipping';
        }
        this.invoiceStatuses['40'] = 'Payment Required';
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x40000200) > 0 ) {
            this.orderStatuses['40'] = 'Payment Required';
        }
        if( M.modFlagOn('ciniki.sapos', 0x20000000) ) {
            this.orderStatuses['30'] = 'Pending Shipping';
            this.invoiceStatuses['30'] = 'Pending Shipping';
            this.invoiceStatuses['45'] = 'Pending Pickup';
            this.orderStatuses['45'] = 'Pending Pickup';
            this.shippingStatuses['20'] = 'Instore Pickup';
            this.shippingStatuses['55'] = 'Ready for Pickup';
            this.shippingStatuses['60'] = 'Picked Up';

        }
        this.invoiceStatuses['50'] = 'Paid';
        this.invoiceStatuses['55'] = 'Refund Required';
        this.invoiceStatuses['60'] = 'Refunded';
        this.invoiceStatuses['65'] = 'Void';
        this.orderStatuses['50'] = 'Fulfilled';
        this.orderStatuses['55'] = 'Refund Required';
        this.orderStatuses['60'] = 'Refunded';
        this.orderStatuses['65'] = 'Void';
        this.paymentStatuses['40'] = 'Deposit';
        this.paymentStatuses['50'] = 'Paid';
        this.paymentStatuses['55'] = 'Refund Required';
        this.paymentStatuses['60'] = 'Refunded';

        this.edit.sections.details.fields.status.options = this.invoiceStatuses;
        this.edit.sections.details.fields.payment_status.options = this.paymentStatuses;
        this.edit.sections.details.fields.shipping_status.options = this.shippingStatuses;
        this.edit.sections.shipping.active = ((M.curTenant.modules['ciniki.sapos'].flags&0x20400040)>0)?'yes':'no';
        this.edit.sections.work.active = ((M.curTenant.modules['ciniki.sapos'].flags&0x020000)>0)?'yes':'no';

        //
        // Determine what types we have available
        //
        this.invoiceTypes = {};
        var ct = 0;
        this.default_invoice_type = '';
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x01) > 0 ) {
            this.invoiceTypes['10'] = 'Invoice';
            if( this.default_invoice_type == '' ) { this.default_invoice_type = '10'; }
            ct++;
            if( (M.curTenant.modules['ciniki.sapos'].flags&0x1000) > 0 ) {
                this.invoiceTypes['11'] = 'Monthly';
                ct++;
                this.invoiceTypes['16'] = 'Quarterly';
                ct++;
                this.invoiceTypes['19'] = 'Yearly';
                ct++;
            }
        }
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x20) > 0 ) {
            this.invoiceTypes['40'] = 'Order';
            if( this.default_invoice_type == '' ) { this.default_invoice_type = '40'; }
            ct++;
        }
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x10) > 0 ) {
            this.invoiceTypes['30'] = 'POS';
            if( this.default_invoice_type == '' ) { this.default_invoice_type = '30'; }
            ct++;
        }
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x08) > 0 ) {
            this.invoiceTypes['20'] = 'Cart';
            if( this.default_invoice_type == '' ) { this.default_invoice_type = '20'; }
            ct++;
        }
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x010000) > 0 ) {
            this.invoiceTypes['90'] = 'Quote';
            if( this.default_invoice_type == '' ) { this.default_invoice_type = '90'; }
            ct++;
        }
        if( ct == 1 ) {
//          this.invoice.sections.details.list.invoice_type_text.visible = 'no';
            this.edit.sections.details.fields.invoice_type.active = 'no';
        } else {
//          this.invoice.sections.details.list.invoice_type_text.visible = 'yes';
            this.edit.sections.details.fields.invoice_type.active = 'yes';
        }
        this.edit.sections.details.fields.invoice_type.toggles = this.invoiceTypes;
        this.item.sections.details.fields.code.active = ((M.curTenant.modules['ciniki.sapos'].flags&0x0400)>0?'yes':'no');

        //
        // Setup the taxtypes available for the tenant
        //
        if( M.curTenant.modules['ciniki.taxes'] != null ) {
            this.item.sections.details.fields.taxtype_id.active = 'yes';
            this.item.sections.details.fields.taxtype_id.options = {'0':'No Taxes'};
            if( M.curTenant.taxes != null && M.curTenant.taxes.settings.types != null ) {
                for(i in M.curTenant.taxes.settings.types) {
                    this.item.sections.details.fields.taxtype_id.options[M.curTenant.taxes.settings.types[i].type.id] = M.curTenant.taxes.settings.types[i].type.name;
                }
            }
            //
            // Setup the tax locations
            //
            if( (M.curTenant.modules['ciniki.taxes'].flags&0x01) > 0 
                && M.curTenant.taxes.settings != null
                && M.curTenant.taxes.settings.locations != null
                ) {
                var locations = {'0':'Use Shipping Address'};
                var locs = M.curTenant.taxes.settings.locations;
                for(i in locs) {
                    locations[locs[i].location.id] = locs[i].location.name + ' [' + (locs[i].location.rates!=null?locs[i].location.rates:'None') + ']';
                }
                this.edit.sections.details.fields.tax_location_id.active = 'yes';
                this.edit.sections.details.fields.tax_location_id.options = locations;
            } else {
                this.edit.sections.details.fields.tax_location_id.options = {};
                this.edit.sections.details.fields.tax_location_id.active = 'no';
            }
        } else {
            this.edit.sections.details.fields.tax_location_id.active = 'no';
            this.edit.sections.details.fields.tax_location_id.options = {};
            this.item.sections.details.fields.taxtype_id.active = 'no';
            this.item.sections.details.fields.taxtype_id.options = {'0':'No Taxes'};
        }
        
        //
        // If products or first aid, show available field
        //
        if( (M.curTenant.modules['ciniki.products'] != null && (M.curTenant.modules['ciniki.products'].flags&0x04) > 0)
            || (M.curTenant.modules['ciniki.fatt'] != null && (M.curTenant.modules['ciniki.fatt'].flags&0x01) > 0)
            || (M.curTenant.modules['ciniki.herbalist'] != null)
            ) {
            this.item.sections.details.fields.code.livesearchcols=3;
            this.item.sections.details.fields.code.headerValues = ['Item', 'Available', 'Price'];
            this.item.sections.details.fields.description.livesearchcols=3;
            this.item.sections.details.fields.description.headerValues = ['Item', 'Available', 'Price'];
        } else {
            this.item.sections.details.fields.code.livesearchcols=2;
            this.item.sections.details.fields.code.headerValues = ['Item', 'Price'];
            this.item.sections.details.fields.description.livesearchcols=2;
            this.item.sections.details.fields.description.headerValues = ['Item', 'Price'];
        }

        if( (M.curTenant.modules['ciniki.sapos'].flags&0x40) ) {
            this.invoice.sections.shipitems.active = 'yes';
            this.invoice.sections.items.active = 'no';
        } else {
            this.invoice.sections.shipitems.active = 'no';
            this.invoice.sections.items.active = 'yes';
        }

        //
        // Setup the donation flags
        //
        this.item.sections.details.fields.flags1 = {'label':'Donation', 
            'type':'flagtoggle', 'field':'flags', 'bit':0x8000, 'default':'off', 
            'active':'no',
            'onchange':'M.ciniki_sapos_invoice.item.updateDonation',
            };
        if( M.modFlagSet('ciniki.sapos', 0x06000000) == 'yes' ) {
            this.item.sections.details.fields.flags1 = {'label':'Donation', 
                'type':'flagspiece', 'field':'flags', 'mask':0x8800, 
                'toggle':'yes', 'join':'yes', 'none':'yes',
                'flags':{'12':{'name':'Partial'},'16':{'name':'Full Amount'}},
                'onchange':'M.ciniki_sapos_invoice.item.updateDonation',
                'active':'yes',
                };
        } 
        else if( M.modFlagSet('ciniki.sapos', 0x02000000) == 'yes' ) {
            this.item.sections.details.fields.flags1.active = 'yes';
        }

        if( args.item_id != null && args.item_id != '' ) {
            this.item.open(cb,args.item_id);
        } else if( args.items != null && args.customer_id != null ) {
            // Create new invoice with item
            this.createInvoice(cb, args.customer_id, null, args.items, args);
        } else if( args.objects != null && args.customer_id != null ) {
            // Create new invoice with this object/object_id
            this.createInvoice(cb, args.customer_id, args.objects, null, args);
        } else if( args.object != null && args.object_id != null && args.customer_id != null ) {
            // Create new invoice with this object/object_id
            this.createInvoice(cb, args.customer_id, [{'object':args.object,'id':args.object_id,'quantity':args.quantity}], null, args);
        } else if( args.object != null && args.object_id != null ) {
            // Create new invoice with this object/object_id
            this.createInvoice(cb, 0, [{'object':args.object,'id':args.object_id}], null, args);
        } else if( args.action != null && args.action == 'addorder' && args.invoice_type != null ) {
            this.addorder.open(cb, args.customer_id, args.name, args.invoice_type);
        } else if( args.customer_id != null && args.invoice_type != null ) {
            this.createInvoice(cb, args.customer_id, null, null, args);
        } else if( args.customer_id != null ) {
            // Create new invoice with just customer
            this.createInvoice(cb, args.customer_id, null, null, args);
        } else if( args.invoice_type != null ) {
            // Create new invoice with just customer
            this.createInvoice(cb, null, null, null, args);
        } else if( args.invoice_id != null && args.transaction_amount != null ) {
            this.transaction.open(cb,0,args.invoice_id,'now',args.transaction_amount);
        } else if( args.invoice_id != null ) {
            // Edit an existing invoice
            this.showInvoice(cb, args.invoice_id, (args.list!=null?args.list:[]));
        } else {
            // Add blank invoice
            this.createInvoice(cb, 0, null, null, args);
        }
    };

    this.createInvoice = function(cb, cid, objects, items, args) {
        var c = '';
        var cm = '';
        // Create the array of items to be added to the new invoice
        if( objects != null ) {
            for(i in objects) {
                c += cm + objects[i].object + ':' + objects[i].id;
                cm = ',';
            }
            c = 'objects=' + c + '&';
        }
        if( args != null && args.type != null ) {
            if( (M.curTenant.modules['ciniki.sapos'].flags&0x01) > 0 && args.type == 10) {
                c += 'invoice_type=10&';
            } else if( (M.curTenant.modules['ciniki.sapos'].flags&0x1000) > 0 && args.type == 11) {
                c += 'invoice_type=11&';
            } else if( (M.curTenant.modules['ciniki.sapos'].flags&0x08) > 0 && args.type == 20) {
                c += 'invoice_type=20&';
            } else if( (M.curTenant.modules['ciniki.sapos'].flags&0x10) > 0 && args.type == 30) {
                c += 'invoice_type=30&';
            } else if( (M.curTenant.modules['ciniki.sapos'].flags&0x20) > 0 && args.type == 40) {
                c += 'invoice_type=40&';
            } else if( (M.curTenant.modules['ciniki.sapos'].flags&0x010000) > 0 && args.type == 90) {
                c += 'invoice_type=90&';
            } else {
                c += 'invoice_type=' + this.default_invoice_type + '&';
            }
        } else {
            c += 'invoice_type=' + this.default_invoice_type + '&';
        }
        if( args != null && args.invoice_date != null && args.invoice_date != '' ) {
            c += 'invoice_date=' + encodeURIComponent(args.invoice_date) + '&';
        }
        if( args != null && args.bill_parent != null && args.bill_parent == 'yes' ) {
            c += 'bill_parent=yes&';
        }
        if( items != null ) {
            var json = '';
            cm = '';
            for(i in items) {
                var item = ''
                for(j in items[i]) {
                    item += (item!=''?',':'') + '"' + j + '":"' + items[i][j] + '"';
                }
                json += '{' + item + '}';
            }
            c += 'items=' + encodeURIComponent('[' + json + ']');
        }
        // Check if this should be added to an existing invoice
        if( args != null && args.invoice_id != null && args.invoice_id > 0 && objects != null ) {
            M.api.postJSONCb('ciniki.sapos.invoiceObjectsAdd', {'tnid':M.curTenantID,
                'invoice_id':args.invoice_id, 'customer_id':cid}, c, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    var p = M.ciniki_sapos_invoice.invoice;
                    p.invoice_id = args.invoice_id;
                    if( rsp.object != null && rsp.object_id != null && args.regOpenFn != null && args.regOpenFn != '' ) {
                        eval(args.regOpenFn + '(' + args.invoice_id + ',\'' + rsp.object + '\',\'' + rsp.object_id + '\');');
                    } else {
                        M.ciniki_sapos_invoice.showInvoiceFinish(cb, rsp);
                    }
                });
        } else {
            // Create the new invoice, and then display it
            M.api.postJSONCb('ciniki.sapos.invoiceAdd', {'tnid':M.curTenantID,
                'customer_id':cid}, c, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    var p = M.ciniki_sapos_invoice.invoice;
                    p.invoice_id = rsp.invoice.id;
                    if( rsp.object != null && rsp.object_id != null && args.regOpenFn != null && args.regOpenFn != '' ) {
                        eval(args.regOpenFn + '(' + rsp.invoice.id + ',\'' + rsp.object + '\',\'' + rsp.object_id + '\');');
                    } else {
                        M.ciniki_sapos_invoice.showInvoiceFinish(cb, rsp);
                    }
                });
         }
    };

    this.showInvoice = function(cb, iid, list) {
        if( iid != null ) { this.invoice.invoice_id = iid; }
        if( list != null ) { this.invoice.prevnext.list = list; }
        M.api.getJSONCb('ciniki.sapos.invoiceGet', {'tnid':M.curTenantID,
            'invoice_id':this.invoice.invoice_id}, function(rsp) {
                if( rsp.stat != 'ok' ) {
                    M.api.err(rsp);
                    return false;
                }
                var p = M.ciniki_sapos_invoice.invoice;
                M.ciniki_sapos_invoice.showInvoiceFinish(cb, rsp);
            });
    };

    this.showInvoiceFinish = function(cb, rsp) {
        var p = this.invoice;
        p.data = rsp.invoice;
        // Setup prev/next buttons
        p.prevnext.prev_id = 0;
        p.prevnext.next_id = 0;
        if( p.prevnext.list != null ) {
            for(i in p.prevnext.list) {
                if( p.prevnext.next_id == -1 ) {
                    p.prevnext.next_id = p.prevnext.list[i].invoice.id;
                    break;
                } else if( p.prevnext.list[i].invoice.id == p.invoice_id ) {
                    p.prevnext.next_id = -1;
                } else {
                    p.prevnext.prev_id = p.prevnext.list[i].invoice.id;
                }
            }
        }

//        if( rsp.invoice.status < 50 ) {
            p.sections._buttons.buttons.record.visible='yes';
//        } else {
//            p.sections._buttons.buttons.record.visible='no';
//        }
/*        p.data.flags_text = '';
        for(i in this.invoiceFlags) {
            if( (rsp.invoice.flags&Math.pow(2,i-1)) > 0 ) {
                p.data.flags_text += (p.data.flags_text!=''?', ':'') + this.invoiceFlags[i].name;
            }
        } */
        this.edit.sections.details.fields.status.visible = 'yes';
        switch(rsp.invoice.invoice_type) {
            case '10': 
                this.invoice.title = 'Invoice';
                this.invoice.sections.details.list.invoice_number.label = 'Invoice #';
                this.invoice.sections.details.list.invoice_date.label = 'Invoice Date';
                this.invoice.sections._buttons.buttons.delete.label = 'Delete Invoice';
                this.invoice.sections.details.list.submitted_by.visible = 'no';
                this.edit.sections.details.fields.status.options = M.ciniki_sapos_invoice.invoiceStatuses;
                break;
            case '11': 
                this.invoice.title = 'Monthly Invoice';
                this.invoice.sections.details.list.invoice_number.label = 'Recurring';
                this.invoice.sections.details.list.invoice_date.label = 'Next Invoice Date';
                this.invoice.sections._buttons.buttons.delete.label = 'Delete Recurring Invoice';
                this.invoice.sections.details.list.submitted_by.visible = 'no';
                this.edit.sections.details.fields.status.options = M.ciniki_sapos_invoice.invoiceStatuses;
                if( M.modFlagOn('ciniki.sapos', 0x800000) ) {
                    this.invoice.sections.details.list.stripe_pm_id.visible = 'yes';
                }
                break;
            case '16': 
                this.invoice.title = 'Quarterly Invoice';
                this.invoice.sections.details.list.invoice_number.label = 'Recurring';
                this.invoice.sections.details.list.invoice_date.label = 'Next Invoice Date';
                this.invoice.sections._buttons.buttons.delete.label = 'Delete Recurring Invoice';
                this.invoice.sections.details.list.submitted_by.visible = 'no';
                this.edit.sections.details.fields.status.options = M.ciniki_sapos_invoice.invoiceStatuses;
                if( M.modFlagOn('ciniki.sapos', 0x800000) ) {
                    this.invoice.sections.details.list.stripe_pm_id.visible = 'yes';
                }
                break;
            case '19': 
                this.invoice.title = 'Yearly Invoice';
                this.invoice.sections.details.list.invoice_number.label = 'Recurring';
                this.invoice.sections.details.list.invoice_date.label = 'Next Invoice Date';
                this.invoice.sections._buttons.buttons.delete.label = 'Delete Recurring Invoice';
                this.invoice.sections.details.list.submitted_by.visible = 'no';
                this.edit.sections.details.fields.status.options = M.ciniki_sapos_invoice.invoiceStatuses;
                if( M.modFlagOn('ciniki.sapos', 0x800000) ) {
                    this.invoice.sections.details.list.stripe_pm_id.visible = 'yes';
                }
                break;
            case '20': 
                this.invoice.title = 'Shopping Cart';
                this.invoice.sections.details.list.invoice_number.label = 'Cart #';
                this.invoice.sections.details.list.invoice_date.label = 'Cart Date';
                this.invoice.sections._buttons.buttons.delete.label = 'Delete Cart';
                this.invoice.sections.details.list.submitted_by.visible = 'no';
                this.edit.sections.details.fields.status.options = M.ciniki_sapos_invoice.orderStatuses;
                break;
            case '30': 
                this.invoice.title = 'POS';
                this.invoice.sections.details.list.invoice_number.label = 'POS #';
                this.invoice.sections.details.list.invoice_date.label = 'POS Date';
                this.invoice.sections._buttons.buttons.delete.label = 'Delete Sale';
                this.invoice.sections.details.list.submitted_by.visible = 'no';
                this.edit.sections.details.fields.status.options = M.ciniki_sapos_invoice.orderStatuses;
                break;
            case '40': 
                this.invoice.title = 'Order';
                this.invoice.sections.details.list.invoice_number.label = 'Order #';
                this.invoice.sections.details.list.invoice_date.label = 'Order Date';
                this.invoice.sections._buttons.buttons.delete.label = 'Delete Order';
                this.invoice.sections.details.list.submitted_by.visible = 'yes';
                this.edit.sections.details.fields.status.options = M.ciniki_sapos_invoice.orderStatuses;
                break;
            case '90': 
                this.invoice.title = 'Quote';
                this.invoice.sections.details.list.invoice_number.label = 'Quote #';
                this.invoice.sections.details.list.invoice_date.label = 'Quote Date';
                this.invoice.sections._buttons.buttons.delete.label = 'Delete Quote';
                this.invoice.sections.details.list.submitted_by.visible = 'no';
                this.edit.sections.details.fields.status.visible = 'no';
                break;
        }
        p.sections.details.list.due_date.visible=(rsp.invoice.due_date!='')?'yes':'no';
        p.sections.details.list.flags_text.visible=(rsp.invoice.flags>0)?'yes':'no';
        p.sections.details.list.po_number.visible=(rsp.invoice.po_number!='')?'yes':'no';
        p.sections.details.list.submitted_by.visible=(rsp.invoice.submitted_by!='')?'yes':'no';
        p.sections.details.list.receipt_number.visible=(rsp.invoice.receipt_number!='')?'yes':'no';
        if( M.curTenant.sapos.settings['rules-invoice-submit-require-po_number']
            && M.curTenant.sapos.settings['rules-invoice-submit-require-po_number'] == 'yes' ) {
            // Force visible if required field
            p.sections.details.list.po_number.visible = 'yes';
        }
        p.sections.customer_notes.visible=(rsp.invoice.customer_notes!='')?'yes':'no';
        p.sections.internal_notes.visible=(rsp.invoice.internal_notes!='')?'yes':'no';
        if( rsp.invoice.status < 50 ) {
//          p.sections.details.list.status_text.visible = 'yes';
            p.sections.details.list.payment_status_text.visible = (rsp.invoice.invoice_type<90&&rsp.invoice.payment_status>0)?'yes':'no';
            p.sections.details.list.shipping_status_text.visible = (rsp.invoice.invoice_type<90&&rsp.invoice.shipping_status>0)?'yes':'no';
            p.sections.details.list.manufacturing_status_text.visible = (rsp.invoice.invoice_type<90&&rsp.invoice.manufacturing_status>0)?'yes':'no';
            // Hide if only shipping status visible
            if( rsp.invoice.payment_status == 0 && rsp.invoice.manufacturing_status == 0 ) {
                p.sections.details.list.shipping_status_text.visible = 'no';
            }
        } else {
//          p.sections.details.list.status_text.visible = 'yes';
            p.sections.details.list.payment_status_text.visible = 'no';
            p.sections.details.list.shipping_status_text.visible = 'no';
            p.sections.details.list.manufacturing_status_text.visible = 'no';
        }
        if( rsp.invoice.customer_id > 0 ) {
            p.sections.customer_details.addTxt = 'Edit Customer';
            p.sections.customer_details.changeTxt = 'Change Customer';
        } else {
            p.sections.customer_details.addTxt = 'Add Customer';
            p.sections.customer_details.changeTxt = '';
        }
        // Must be owner/employee/sysadmin to add/edit customers
        p.rightbuttons = {};
        if( rsp.invoice.status < 45 || (M.curTenant.sapos.settings['rules-invoice-paid-change-items'] != null && M.curTenant.sapos.settings['rules-invoice-paid-change-items'] == 'yes') ) {
            p.addButton('edit', 'Edit', 'M.ciniki_sapos_invoice.editInvoice(\'M.ciniki_sapos_invoice.showInvoice();\',M.ciniki_sapos_invoice.invoice.invoice_id);');
        }
//        if( rsp.invoice.invoice_type == '10' ) {
//            if( p.rightbuttons['add'] == null ) {
//                this.invoice.addButton('add', 'Invoice', 'M.ciniki_sapos_invoice.createInvoice(M.ciniki_sapos_invoice.invoice.cb,0,null);');
//            }
//        } else if( p.rightbuttons['add'] != null ) {
//            delete(p.rightbuttons['add']);
//        }
        p.sections._buttons.buttons.delete.visible=(rsp.invoice.status<40&&(rsp.invoice.transactions==null||rsp.invoice.transactions.length==0)&&(rsp.invoice.shipments==null||rsp.invoice.shipments.length==0))?'yes':'no';
        p.sections.shipitems.addTxt = (rsp.invoice.status < 45)?'Add':'';
        p.sections.items.addTxt = (rsp.invoice.status < 45||(M.curTenant.sapos.settings['rules-invoice-paid-change-items'] != null && M.curTenant.sapos.settings['rules-invoice-paid-change-items'] == 'yes'))?'Add':'';
        if( rsp.invoice.billing_name != '' || rsp.invoice.billing_address1 != '' ) {
            p.sections.billing.visible = 'yes';
            p.data.billing_address = M.formatAddress({
                'name':p.data.billing_name,
                'address1':p.data.billing_address1,
                'address2':p.data.billing_address2,
                'city':p.data.billing_city,
                'province':p.data.billing_province,
                'postal':p.data.billing_postal,
                'country':p.data.billing_country,
                });
            p.data.shipping_address = M.formatAddress({
                'name':p.data.shipping_name,
                'address1':p.data.shipping_address1,
                'address2':p.data.shipping_address2,
                'city':p.data.shipping_city,
                'province':p.data.shipping_province,
                'postal':p.data.shipping_postal,
                'country':p.data.shipping_country,
                'phone':p.data.shipping_phone,
                });
        } else {
            p.sections.billing.visible = 'no';
        }
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x020000)>0 && rsp.invoice.work_address1 != '' ) {
            p.sections.work.visible = 'yes';
            p.data.work_address = M.formatAddress({
                'address1':p.data.work_address1,
                'address2':p.data.work_address2,
                'city':p.data.work_city,
                'province':p.data.work_province,
                'postal':p.data.work_postal,
                'country':p.data.work_country,
                });
        } else {
            p.sections.work.visible = 'no';
        }
//      p.sections.shipping.visible=(rsp.invoice.shipping_status>0&&(rsp.invoice.shipping_name!=''||rsp.invoice.shipping_address1!=''))?'yes':'no';
        p.sections.shipping.visible=(rsp.invoice.shipping_status>0||rsp.invoice.preorder_status>0||rsp.invoice.invoice_type==40)?'yes':'no';
        p.sections.tallies.visible='yes';
        p.data.tallies = {};
        if( (M.curTenant.modules['ciniki.sapos'].flags&0x0800) > 0 ) {
            p.data.tallies['total_nopromo_quantity'] = {'tally':{'description':'Number of Items', 'amount':rsp.invoice.total_nopromo_quantity}};
        }
        p.data.tallies['subtotal'] = {'tally':{'description':'Sub Total', 'amount':(rsp.invoice.subtotal_amount!=null)?rsp.invoice.subtotal_amount_display:'0.00'}};
        if( rsp.invoice.discount_amount > 0 ) {
            var discount = '';
            if( rsp.invoice.subtotal_discount_amount != 0 ) {
                discount = '-' + rsp.invoice.subtotal_discount_amount_display;
            }
            if( rsp.invoice.subtotal_discount_percentage != 0 ) {
                discount += ((rsp.invoice.subtotal_discount_amount != 0)?', ':'') + '-' + rsp.invoice.subtotal_discount_percentage + '%';
            }
            p.data.tallies['discount_amount'] = {'tally':{'description':'Overall discount (' + discount + ')', 'amount':(rsp.invoice.discount_amount!=null)?'-'+rsp.invoice.discount_amount_display:'0.00'}};
        }
        if( (rsp.invoice.flags&0x03) > 1 ) {
            p.data.tallies['shipping'] = {'tally':{'description':'Shipping & Handling', 'amount':(rsp.invoice.shipping_amount!=null)?rsp.invoice.shipping_amount_display:'0.00'}};
        }
        if( rsp.invoice.taxes != null ) {
            for(i in rsp.invoice.taxes) {
                p.data.tallies['tax'+i] = {'tally':{'description':rsp.invoice.taxes[i].tax.description,
                    'amount':rsp.invoice.taxes[i].tax.amount_display}};
            }
        }
        p.data.tallies['total'] = {'tally':{'description':'Total', 'amount':rsp.invoice.total_amount_display}};
        if( rsp.invoice.total_savings > 0 && (rsp.invoice.flags&0x01) == 0 ) {
            p.data.tallies['savings'] = {'tally':{'description':'Savings', 'amount':rsp.invoice.total_savings_display}};
        }
        if( rsp.invoice.transactions.length > 0 ) {
            p.sections.transactions.visible='yes';
            p.data.transactions = rsp.invoice.transactions;
            if( rsp.invoice.balance_amount_display != null ) {
                p.data.transactions.push({'transaction':{'id':'0', 
                    'transaction_date':'Balance Owing', 
                    'transaction_type':0,
                    'transaction_type_text':'',
                    'customer_amount':rsp.invoice.balance_amount_display}});
            }
        } else {
            p.sections.transactions.visible='no';
        }
//        if( M.curTenant.sapos != null && M.curTenant.sapos.settings != null 
//            && M.curTenant.sapos.settings['paypal-api-processing'] != null 
//            && M.curTenant.sapos.settings['paypal-api-processing'] == 'yes' ) {
//            p.sections._buttons.buttons.terminal.visible='yes';
//        } else {
//            p.sections._buttons.buttons.terminal.visible='no';
//        }
/* REMOVED - OLD SHIPMENTS CODE, needs a rewrite to be good for general use
        if( rsp.invoice.shipping_status > 0 ) {
            if( M.curTenant.permissions.owners != null
                || M.curTenant.permissions.employees != null
                || (M.userPerms&0x01) > 0 ) {
//              p.sections._buttons.buttons.picklist.visible = (rsp.invoice.status>15&&rsp.invoice.status<50?'yes':'no');
                p.sections.shipments.addTxt = (rsp.invoice.status<50?'Add Shipment':'');
            } else {
                p.sections.shipments.addTxt = '';
//              p.sections._buttons.buttons.picklist.visible = 'no';
            }
            p.sections.shipments.visible = (rsp.invoice.status>15?'yes':'no');
            if( p.data.shipments != null ) {
                p.sections.shipments.visible = 'yes';
                var max_num = 0;
                for(i in p.data.shipments) {
                    if( p.data.shipments[i].shipment.shipment_number != null && parseInt(p.data.shipments[i].shipment.shipment_number) > max_num ) {
                        max_num = parseInt(p.data.shipments[i].shipment.shipment_number);
                    }
                }
                p.nextShipmentNumber = max_num+1;
            } else {
//              p.sections.shipments.visible = 'no';
                p.nextShipmentNumber = 1;
            }
        } else {
//          p.sections._buttons.buttons.picklist.visible = 'no';
            if( p.data.shipments != null && p.data.shipments.length > 0 ) {
                p.sections.shipments.addTxt = '';
                p.sections.shipments.visible = 'yes';
            } else {
                p.sections.shipments.visible = 'no';
            }
        }
*/
//        if( M.modFlagOn('ciniki.web', 0x20) ) {
//            p.sections._buttons.buttons.submitorder.visible = ((rsp.invoice.invoice_type=='40'||rsp.invoice.invoice_type=='20')&&rsp.invoice.items.length>0&&rsp.invoice.status==10?'yes':'no');
//        } else {
//            p.sections._buttons.buttons.submitorder.visible = 'no';
//        }
        if( (M.curTenant.permissions.owners != null || M.curTenant.permissions.employees != null || (M.userPerms&0x01) > 0) 
            && rsp.invoice.invoice_type == '40' && rsp.invoice.status < 40
            ) {
            p.sections._buttons.buttons.applydiscount.visible = 'yes';
        } else {
            p.sections._buttons.buttons.applydiscount.visible = 'no';
        }
//      p.sections._buttons.buttons.print.visible = (rsp.invoice.status>10?'yes':'no');
//      p.sections._buttons.buttons.printenv.visible = (rsp.invoice.status>10?'yes':'no');
        if( rsp.invoice.status > 10 && (M.curTenant.sapos.settings['ui-options-print-picklist'] == null 
            || M.curTenant.sapos.settings['ui-options-print-picklist'] == 'yes') 
            && ( M.curTenant.permissions.owners != null
                || M.curTenant.permissions.employees != null
                || (M.userPerms&0x01) > 0 ) 
            ) {
            p.sections._buttons.buttons.picklist.visible = 'yes';
        } else {
            p.sections._buttons.buttons.picklist.visible = 'no';
        }
        p.sections._buttons.buttons.picklist.visible = 'no';
        if( rsp.invoice.status > 10 && (M.curTenant.sapos.settings['ui-options-print-invoice'] == null 
            || M.curTenant.sapos.settings['ui-options-print-invoice'] == 'yes') 
            ) {
            p.sections._buttons.buttons.print.visible = 'yes';
        } else {
            p.sections._buttons.buttons.print.visible = 'no';
        }
/*        if( rsp.invoice.status > 10 && (M.curTenant.sapos.settings['ui-options-print-envelope'] == null 
            || M.curTenant.sapos.settings['ui-options-print-envelope'] == 'yes') 
            ) {
            p.sections._buttons.buttons.printenv.visible = 'yes';
        } else {
            p.sections._buttons.buttons.printenv.visible = 'no';
        } */
        if( rsp.invoice.invoice_type == 90 ) {
            p.sections._buttons.buttons.record.visible = 'no';
//            p.sections._buttons.buttons.terminal.visible = 'no';
//            p.sections._buttons.buttons.submitorder.visible = 'no';
            p.sections._buttons.buttons.print.visible = 'no';
            p.sections._buttons.buttons.picklist.visible = 'no';
            p.sections._buttons.buttons.printquote.visible = 'yes';
            p.sections._buttons.buttons.delete.visible = 'yes';
//            p.sections._buttons.buttons.printenv.visible = 'no';
        } else {
            p.sections._buttons.buttons.printquote.visible = 'no';
        }
        if( rsp.invoice.items.length == 0 && rsp.invoice.transactions.length == 0 ) {
            p.sections._buttons.buttons.delete.visible = 'yes';
        }
        if( rsp.invoice.customer_id > 0 && rsp.invoice.invoice_type != 11 && rsp.invoice.invoice_type != 16 && rsp.invoice.invoice_type != 19 
            && M.curTenant.modules['ciniki.mail'] != null
            ) {
            p.sections.messages.visible = 'yes';
//          p.sections._buttons.buttons.email.visible = 'yes';
        } else {
            p.sections.messages.visible = 'no';
//          p.sections._buttons.buttons.email.visible = 'no';
        }
//      p.sections.customer_notes.visible=(rsp.invoice.invoice_notes!='')?'yes':'no';
//      p.sections.internal_notes.visible=(rsp.invoice.internal_notes!='')?'yes':'no';
        this.invoice.addButton('next', 'Next');
        p.refresh();
        p.show(cb);
    };

    this.updateInvoiceCustomer = function(cid) {
        // If the customer has changed, then update the details of the invoice
        if( cid != null && this.invoice.data.customer_id != cid ) {
            // Update the customer attached to the invoice, and update shipping/billing records for the invoice
            M.api.getJSONCb('ciniki.sapos.invoiceUpdate', {'tnid':M.curTenantID,
                'invoice_id':this.invoice.invoice_id, 'customer_id':cid, 
                'billing_update':'yes', 'shipping_update':'yes', 'work_update':'yes'}, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.showInvoiceFinish(null,rsp);
                });
        } else {
            M.api.getJSONCb('ciniki.sapos.invoiceUpdate', {'tnid':M.curTenantID,
                'invoice_id':this.invoice.invoice_id, 
                'billing_update':'yes', 'shipping_update':'yes'}, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.showInvoiceFinish(null,rsp);
                });
//          this.showInvoice();
        }
    };

    this.editInvoice = function(cb, iid) {
        if( iid != null ) { this.edit.invoice_id = iid; }
        if( this.invoice.invoice_id > 0 ) {
            M.api.getJSONCb('ciniki.sapos.invoiceGet', {'tnid':M.curTenantID,
                'invoice_id':this.invoice.invoice_id}, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    var p = M.ciniki_sapos_invoice.edit;
                    p.data = rsp.invoice;
                    p.sections.shipping.fields.flags_2.active = M.modFlagSet('ciniki.sapos', 0x040000);
                    if( p.sections.details.fields.payment_status.visible == 'yes' ) {
                        p.sections.details.fields.payment_status.visible = ((M.curTenant.modules['ciniki.sapos'].flags&0x40000200)>0||rsp.invoice.payment_status>0)?'yes':'no';
                    }
                    if( p.sections.details.fields.shipping_status.visible == 'yes' ) {
                        p.sections.details.fields.shipping_status.visible = ((M.curTenant.modules['ciniki.sapos'].flags&0x40)>0||rsp.invoice.shipping_status>0)?'yes':'no';
                    }
                    if( p.sections.details.fields.manufacturing_status.visible == 'yes' ) {
                        p.sections.details.fields.manufacturing_status.visible = ((M.curTenant.modules['ciniki.sapos'].flags&0x80)>0||rsp.invoice.manufacturing_status>0)?'yes':'no';
                    }
                    p.refresh();
                    p.show(cb);
                    p.updateForm();
                });
        }
    };

    this.saveInvoice = function() {
        var c = this.edit.serializeForm('no');
        if( c != '' ) {
            M.api.postJSONCb('ciniki.sapos.invoiceUpdate', {'tnid':M.curTenantID,
                'invoice_id':this.edit.invoice_id}, c, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.edit.close();
                });
        } else {
            this.edit.close();
        }
    };

    this.updateInvoiceField = function(f, n) {
        var v = prompt(n, M.ciniki_sapos_invoice.invoice.data[f]);
        if( v != null && v != '' ) {
            c = '&' + encodeURIComponent(f) + '=' + encodeURIComponent(v);
            M.api.postJSONCb('ciniki.sapos.invoiceUpdate', {'tnid':M.curTenantID,
                'invoice_id':this.invoice.invoice_id}, c, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.showInvoice();
                });
        }
    };

    this.deleteInvoice = function(iid) {
        if( iid <= 0 ) { return false; }
        M.confirm("Are you sure you want to remove this invoice from the system?",null,function() {
            M.api.getJSONCb('ciniki.sapos.invoiceDelete', {'tnid':M.curTenantID,
                'invoice_id':iid}, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.invoice.close();
                });
        });
    };

    this.printDonationReceipt = function(iid) {
        if( iid <= 0 ) { return false; }
        M.showPDF('ciniki.sapos.donationPDF', {'tnid':M.curTenantID, 'invoice_id':iid});
    };

    this.printInvoice = function(iid) {
        if( iid <= 0 ) { return false; }
//      window.open(M.api.getUploadURL('ciniki.sapos.invoicePDF', {'tnid':M.curTenantID, 'invoice_id':iid}));
//        M.api.openPDF('ciniki.sapos.invoicePDF', {'tnid':M.curTenantID, 'invoice_id':iid});
        M.showPDF('ciniki.sapos.invoicePDF', {'tnid':M.curTenantID, 'invoice_id':iid});
    };

    this.printQuote = function(iid) {
        if( iid <= 0 ) { return false; }
//      window.open(M.api.getUploadURL('ciniki.sapos.quotePDF',
//          {'tnid':M.curTenantID, 'invoice_id':iid}));
        M.api.openPDF('ciniki.sapos.quotePDF', {'tnid':M.curTenantID, 'invoice_id':iid});
    };

    this.printPickList = function(iid) {
        if( iid <= 0 ) { return false; }
//      window.open(M.api.getUploadURL('ciniki.sapos.invoicePDF',
//          {'tnid':M.curTenantID, 'invoice_id':iid, 'type':'picklist'}));
        M.api.openPDF('ciniki.sapos.invoicePDF',
            {'tnid':M.curTenantID, 'invoice_id':iid, 'type':'picklist'});
    };

    this.printEnvelope = function(iid) {
        if( iid <= 0 ) { return false; }
//      window.open(M.api.getUploadURL('ciniki.sapos.invoicePDFEnv',
//          {'tnid':M.curTenantID, 'invoice_id':iid}));
        M.api.openPDF('ciniki.sapos.invoicePDFEnv',
            {'tnid':M.curTenantID, 'invoice_id':iid});
    };

    this.submitOrder = function(iid) {
        M.api.getJSONCb('ciniki.sapos.invoiceAction', {'tnid':M.curTenantID,
            'invoice_id':iid, 'action':'submit'}, function(rsp) {
                if( rsp.stat != 'ok' ) {
                    M.api.err(rsp);
                    return false;
                }
                M.ciniki_sapos_invoice.invoice.close();
            });
    };
    this.orderShipped = function(iid) {
        M.confirm("Have all items on the invoice been shipped?",'All Items Shipped',function() {
            M.api.getJSONCb('ciniki.sapos.invoiceAction', {'tnid':M.curTenantID,
                'invoice_id':iid, 'action':'shipped'}, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.invoice.close();
                });
        });
    };
    this.applyDiscount = function(iid) {
        var d = prompt('Enter Discount Percent', '');
        if( d != '' ) {
            M.api.getJSONCb('ciniki.sapos.invoiceAction', {'tnid':M.curTenantID,
                'invoice_id':iid, 'action':'discount', 'unit_discount_percentage':d}, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.showInvoice();
                });
        }
    };

/*    this.terminalDetails = function() {
        var p = M.ciniki_sapos_invoice.invoice;
        var d = {
            'invoice_id':p.invoice_id,
            'currency':'CAD',
            'total':p.data.balance_amount_display,
            'first_name':'',
            'last_name':'',
            'line1':p.data.billing_address1,
            'line2':p.data.billing_address2,
            'city':p.data.billing_city,
            'province':p.data.billing_province,
            'postal':p.data.billing_postal,
            'country':p.data.billing_country,
            'phone':'',
        };
        if( M.curTenant.intl != null && M.curTenant.intl['intl-default-currency'] != null ) {
            d.currency = M.curTenant.intl['intl-default-currency'];
        }
        if( p.data.billing_name != '' ) {
            var sn = p.data.billing_name.split(' ');
            for(i in sn) {
                if( i == 0 || d.first_name == '' ) { d.first_name = sn[i]; }
                else if( i > 0 && sn[i].length == 1 ) { d.first_name += (d.first_name!=''?' ':'') + sn[i]; }
                else if( i == (sn.length-2) && sn[i].length > 1 && sn[i].length < 4 ) { d.last_name += sn[i] + ' '; }
                else if( i > 0 && i == (sn.length-1) ) { d.last_name += sn[i]; }
            }
        }
        if( p.data.customer.phone_home != null && p.data.customer.phone_home != '' ) {
            d.phone = p.data.customer.phone_home.value;
        }
        if( p.data.customer.phone_cell != null && p.data.customer.phone_cell != '' ) {
            d.phone = p.data.customer.phone_cell.value;
        }
        return d;
    }; */


    this.saveItem = function() {
        if( this.item.item_id > 0 ) {
            var c = this.item.serializeForm('no');
            if( this.item.object != this.item.data.object ) {
                c += 'object=' + this.item.object + '&';
            }
            if( this.item.object_id != this.item.data.object_id ) {
                c += 'object_id=' + this.item.object_id + '&';
            }
            if( this.item.price_id != this.item.data.price_id ) {
                c += 'price_id=' + this.item.price_id + '&';
            }
            if( this.item.sections.details.fields.force_backorder.active == 'yes' ) {
                var fb = this.item.formFieldValue(this.item.sections.details.fields.force_backorder, 'force_backorder');
                if( fb != this.item.data.force_backorder ) {
                    if( fb == 'yes' ) {
                        c += 'flags=' + (this.item.data.flags|0x0200) + '&';
                    } else {
                        c += 'flags=' + (this.item.data.flags^0x0200) + '&';
                    }
                }
            }
            if( c != '' ) {
                M.api.postJSONCb('ciniki.sapos.invoiceItemUpdate', {'tnid':M.curTenantID,
                    'item_id':this.item.item_id}, c, function(rsp) {
                        if( rsp.stat != 'ok' ) {
                            M.api.err(rsp);
                            return false;
                        }
                        M.ciniki_sapos_invoice.item.close();
                    });
            } else {
                this.item.close();
            }
        } else {
            var c = this.item.serializeForm('yes');
            if( this.item.object != '' ) {
                c += 'object=' + this.item.object + '&';
            }
            if( this.item.object_id > 0 ) {
                c += 'object_id=' + this.item.object_id + '&';
            }
            if( this.item.price_id > 0 ) {
                c += 'price_id=' + this.item.price_id + '&';
            }
            M.api.postJSONCb('ciniki.sapos.invoiceItemAdd', {'tnid':M.curTenantID,
                'invoice_id':this.item.invoice_id}, c, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.item.close();
                });
        }
    };

    this.deleteItem = function(iid) {
        if( iid <= 0 ) { return false; }
        M.confirm("Are you sure you want to remove this item?",null,function() {
            M.api.getJSONCb('ciniki.sapos.invoiceItemDelete', {'tnid':M.curTenantID,
                'item_id':iid}, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    M.ciniki_sapos_invoice.item.close();
                });
        });
    };

/*
    this.transaction.open = function(cb, tid, inid, date, amount) {
        if( tid != null ) { this.transaction.transaction_id = tid; }
        if( inid != null ) { this.transaction.invoice_id = inid; }
        if( this.transaction.transaction_id > 0 ) {
            M.api.getJSONCb('ciniki.sapos.transactionGet', {'tnid':M.curTenantID,
                'transaction_id':this.transaction.transaction_id}, function(rsp) {
                    if( rsp.stat != 'ok' ) {
                        M.api.err(rsp);
                        return false;
                    }
                    var p = M.ciniki_sapos_invoice.transaction;
                    p.data = rsp.transaction;
                    p.sections._buttons.buttons.delete.visible='yes';
                    p.refresh();
                    p.show(cb);
                });
        } else {
            var p = M.ciniki_sapos_invoice.transaction;
            p.reset();
            p.data = {};
            if( date != null && date != '' ) {
                if( date == 'now' ) {
                    var dt = new Date();
                    p.data.transaction_date = M.dateFormat(dt) + ' ' + M.dateMake12hourTime2(dt);
                } else {
                    p.data.transaction_date = date;
                }
            }
            if( amount != null && amount != '' ) { p.data.customer_amount = amount;}
            p.sections._buttons.buttons.delete.visible='no';
            p.refresh();
            p.show(cb);
        } 
    };
*/
}

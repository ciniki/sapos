<?php
//
// Description
// -----------
// Check to make sure if the cart has donations or shipping the address(es) have been filled out
// 
// Arguments
// ---------
// ciniki: 
// tnid:            The ID of the current tenant.
// 
// Returns
// ---------
// 
function ciniki_sapos_wng_cartAddressCheck(&$ciniki, $tnid, &$request, $args) {

    if( !isset($args['cart']['customer_id']) ) {
        return array('stat'=>'fail', 'err'=>array('code'=>'ciniki.sapos.498', 'msg'=>'No customer for cart'));
    }
    $cart = $args['cart'];

    ciniki_core_loadMethod($ciniki, 'ciniki', 'customers', 'hooks', 'customerDetails2');
    $rc = ciniki_customers_hooks_customerDetails2($ciniki, $tnid, [
        'customer_id' => $cart['customer_id'],
        'addresses' => 'yes',
        ]);
    if( $rc['stat'] != 'ok' ) {
        return array('stat'=>'fail', 'err'=>array('code'=>'ciniki.sapos.499', 'msg'=>'Unable to find customer', 'err'=>$rc['err']));
    }
    $customer = $rc['customer'];
    $mailing_address = [];
    $shipping_address = [];
    if( isset($customer['addresses']) ) {
        foreach($customer['addresses'] as $address) {
            if( ($address['flags']&0x04) == 0x04 ) {
                $mailing_address = $address;
            }
            if( ($address['flags']&0x01) == 0x01 ) {
                $shipping_address = $address;
            }
        }
    }
//    $customer_address = isset($rc['customer']['addresses'][0]) ? $rc['customer']['addresses'][0] : array();

    $fields = [
        'actions' => [
            'id' => 'action',
            'label' => '',
            'ftype' => 'hidden',
            'value' => 'submit',
            ],
        ];
    if( !isset($args['billing']) || $args['billing'] == 'yes' ) {
        $fields['billing_address1'] = [
            'id' => 'billing_address1',
            'customer_field' => 'address1',
            'label' => 'Address 1',
            'ftype' => 'text',
            'required' => 'yes',
            'size' => 'large',
            'value' => $cart['billing_address1'],
            ];
        $fields['billing_address2'] = [
            'id' => 'billing_address2',
            'customer_field' => 'address2',
            'label' => 'Address 2',
            'ftype' => 'text',
            'required' => 'no',
            'size' => 'large',
            'value' => $cart['billing_address2'],
            ];
        $fields['billing_city'] = [
            'id' => 'billing_city',
            'customer_field' => 'city',
            'label' => 'City',
            'ftype' => 'text',
            'required' => 'yes',
            'size' => 'medium',
            'value' => $cart['billing_city'],
            ];
        $fields['billing_province'] = [
            'id' => 'billing_province',
            'customer_field' => 'province',
            'label' => 'Province/State',
            'ftype' => 'text',
            'required' => 'yes',
            'size' => 'medium',
            'value' => $cart['billing_province'],
            ];
        $fields['billing_postal'] = [
            'id' => 'billing_postal',
            'customer_field' => 'postal',
            'label' => 'Postal Code/Zip Code',
            'ftype' => 'text',
            'required' => 'yes',
            'size' => 'medium',
            'value' => $cart['billing_postal'],
            ];
        $fields['billing_country'] = [
            'id' => 'billing_country',
            'customer_field' => 'country',
            'label' => 'Country',
            'ftype' => 'text',
            'required' => 'yes',
            'size' => 'medium',
            'value' => $cart['billing_country'],
            ];
    }

    if( isset($args['shipping']) && $args['shipping'] == 'yes' ) {
        if( !isset($args['billing']) || $args['billing'] == 'yes' ) {
            $fields['break'] = [
                'id' => 'break',
                'ftype' => 'break',
                'label' => 'Shipping Address',
                ];
        }
        $fields['shipping_address1'] = [
            'id' => 'shipping_address1',
            'customer_field' => 'address1',
            'label' => 'Address 1',
            'ftype' => 'text',
            'required' => 'yes',
            'size' => 'large',
            'value' => $cart['shipping_address1'],
            ];
        $fields['shipping_address2'] = [
            'id' => 'shipping_address2',
            'customer_field' => 'address2',
            'label' => 'Address 2',
            'ftype' => 'text',
            'required' => 'no',
            'size' => 'large',
            'value' => $cart['shipping_address2'],
            ];
        $fields['shipping_city'] = [
            'id' => 'shipping_city',
            'customer_field' => 'city',
            'label' => 'City',
            'ftype' => 'text',
            'required' => 'yes',
            'size' => 'medium',
            'value' => $cart['shipping_city'],
            ];
        $fields['shipping_province'] = [
            'id' => 'shipping_province',
            'customer_field' => 'province',
            'label' => 'Province/State',
            'ftype' => 'text',
            'required' => 'yes',
            'size' => 'medium',
            'value' => $cart['shipping_province'],
            ];
        $fields['shipping_postal'] = [
            'id' => 'shipping_postal',
            'customer_field' => 'postal',
            'label' => 'Postal Code/Zip Code',
            'ftype' => 'text',
            'required' => 'yes',
            'size' => 'medium',
            'value' => $cart['shipping_postal'],
            ];
        $fields['shipping_country'] = [
            'id' => 'shipping_country',
            'customer_field' => 'country',
            'label' => 'Country',
            'ftype' => 'text',
            'required' => 'yes',
            'size' => 'medium',
            'value' => $cart['shipping_country'],
            ];
    }
   
    //
    // Check for any updates from form submission or customer addresses
    //
    $update_args = [];
    $errors = [];
    if( isset($_POST['f-action']) && $_POST['f-action'] == 'submit' ) {
        foreach($fields as $fid => $f) {
            if( $f['ftype'] == 'hidden' ) {
                continue;
            }
            if( isset($_POST["f-{$fid}"]) && $_POST["f-{$fid}"] != $cart[$fid] ) {
                $update_args[$fid] = $_POST["f-{$fid}"];
                $cart[$fid] = $_POST["f-{$fid}"];
                $request['session']['cart'][$fid] = $_POST["f-{$fid}"];
                $fields[$fid]['value'] = $_POST["f-{$fid}"];
            }

            if( isset($f['required']) && $f['required'] == 'yes' 
                && $cart[$fid] == ''
                ) {
                $errors[] = ['msg' => "You must specify {$f['label']}"];
            }
        }
    } else {
        //
        // Check if customer mailing/billing/shipping address can be copied to cart
        //
        foreach($fields as $fid => $f) {
            if( $f['ftype'] == 'hidden' || $f['ftype'] == 'break' ) {
                continue;
            }
            if( (!isset($cart[$fid]) || $cart[$fid] == '')
                && strncmp("mailing_", $fid, 8) == 0
                && isset($mailing_address[$f['customer_field']]) && $mailing_address[$f['customer_field']] != '' 
                ) {
                $update_args[$fid] = $mailing_address[$f['customer_field']];
                $cart[$fid] = $mailing_address[$f['customer_field']];
                $request['session']['cart'][$fid] = $mailing_address[$f['customer_field']];
                $fields[$fid]['value'] = $mailing_address[$f['customer_field']];
            }
            if( (!isset($cart[$fid]) || $cart[$fid] == '')
                && strncmp("shipping_", $fid, 9) == 0
                && isset($shipping_address[$f['customer_field']]) && $shipping_address[$f['customer_field']] != '' 
                ) {
                $update_args[$fid] = $shipping_address[$f['customer_field']];
                $cart[$fid] = $shipping_address[$f['customer_field']];
                $request['session']['cart'][$fid] = $shipping_address[$f['customer_field']];
                $fields[$fid]['value'] = $shipping_address[$f['customer_field']];
            }
        }
    }

    $form_errors = ''; 
    if( count($errors) > 0 ) {
        foreach($errors as $err) {
            $form_errors .= ($form_errors != '' ? '<br/>' : '') . $err['msg'];
        }
    }

    // FIXME: Add check if updates required to customer billing address so on record for next time


    //
    // Check if there is updates
    //
    if( count($errors) == 0 && count($update_args) > 0 ) {
        ciniki_core_loadMethod($ciniki, 'ciniki', 'core', 'private', 'objectUpdate');
        $rc = ciniki_core_objectUpdate($ciniki, $tnid, 'ciniki.sapos.invoice', $cart['id'], $update_args, 0x04);
        if( $rc['stat'] != 'ok' ) {
            return array('stat'=>'fail', 'err'=>array('code'=>'ciniki.sapos.500', 'msg'=>'Unable to update the cart', 'err'=>$rc['err']));
        }
        $updated = 'yes';
        //
        // Check if customer is missing billing and/or shipping addresses and added them
        //
        if( !isset($customer['addresses']) ) {
            //
            // Check if mailing and shipping are the same
            //
            if( !isset($args['shipping']) || $args['shipping'] == 'no' 
                || (
                    $cart['billing_address1'] == $cart['shipping_address1']
                    && $cart['billing_address2'] == $cart['shipping_address2']
                    && $cart['billing_city'] == $cart['shipping_city']
                    && $cart['billing_province'] == $cart['shipping_province']
                    && $cart['billing_postal'] == $cart['shipping_postal']
                    && $cart['billing_country'] == $cart['shipping_country']
                    )
                ) {
                ciniki_core_loadMethod($ciniki, 'ciniki', 'core', 'private', 'objectAdd');
                $rc = ciniki_core_objectAdd($ciniki, $tnid, 'ciniki.customers.address', [
                    'customer_id' => $cart['customer_id'],
                    'flags' => 0x05, // Add as shipping/mailing
                    'address1' => $cart['billing_address1'],
                    'address2' => $cart['billing_address2'],
                    'city' => $cart['billing_city'],
                    'province' => $cart['billing_province'],
                    'postal' => $cart['billing_postal'],
                    'country' => $cart['billing_country'],
                    ], 0x04);
                if( $rc['stat'] != 'ok' ) {
                    return array('stat'=>'fail', 'err'=>array('code'=>'ciniki.sapos.501', 'msg'=>'Unable to save the customer address', 'err'=>$rc['err']));
                }
            } else {
                if( !isset($args['billing']) || $args['billing'] == 'yes' ) {
                    ciniki_core_loadMethod($ciniki, 'ciniki', 'core', 'private', 'objectAdd');
                    $rc = ciniki_core_objectAdd($ciniki, $tnid, 'ciniki.customers.address', [
                        'customer_id' => $cart['customer_id'],
                        'flags' => 0x04, // Add as mailing
                        'address1' => $cart['billing_address1'],
                        'address2' => $cart['billing_address2'],
                        'city' => $cart['billing_city'],
                        'province' => $cart['billing_province'],
                        'postal' => $cart['billing_postal'],
                        'country' => $cart['billing_country'],
                        ], 0x04);
                    if( $rc['stat'] != 'ok' ) {
                        return array('stat'=>'fail', 'err'=>array('code'=>'ciniki.sapos.542', 'msg'=>'Unable to save the customer address', 'err'=>$rc['err']));
                    }
                }
                if( isset($args['shipping']) && $args['shipping'] == 'yes' ) {
                    ciniki_core_loadMethod($ciniki, 'ciniki', 'core', 'private', 'objectAdd');
                    $rc = ciniki_core_objectAdd($ciniki, $tnid, 'ciniki.customers.address', [
                        'customer_id' => $cart['customer_id'],
                        'flags' => 0x01, // Add as shipping
                        'address1' => $cart['shipping_address1'],
                        'address2' => $cart['shipping_address2'],
                        'city' => $cart['shipping_city'],
                        'province' => $cart['shipping_province'],
                        'postal' => $cart['shipping_postal'],
                        'country' => $cart['shipping_country'],
                        ], 0x04);
                    if( $rc['stat'] != 'ok' ) {
                        return array('stat'=>'fail', 'err'=>array('code'=>'ciniki.sapos.543', 'msg'=>'Unable to save the customer address', 'err'=>$rc['err']));
                    }
                }
            }
        }
    }

    //
    // Check if form should be displayed
    //
    $display = '';
    if( count($errors) > 0 ) {
        $display = 'form';
    }
    elseif( (!isset($args['billing']) || $args['billing'] == 'yes')
        && ($cart['billing_address1'] == ''
            || $cart['billing_city'] == ''
            || $cart['billing_province'] == ''
            || $cart['billing_postal'] == '' 
            || $cart['billing_country'] == '' 
            )
        ) {
        $display = 'form';
    }
    elseif( isset($args['shipping']) && $args['shipping'] == 'yes'
        && ($cart['shipping_address1'] == ''
            || $cart['shipping_city'] == ''
            || $cart['shipping_province'] == ''
            || $cart['shipping_postal'] == '' 
            || $cart['shipping_country'] == '' 
            )
        ) {
        $display = 'form';
    }

    if( $display == 'form' ) {
        $blocks[] = [
            'type' => 'form',
            'guidelines' => isset($args['msg']) ? $args['msg'] : '',
            'title' => ((!isset($args['billing']) || $args['billing'] == 'yes') ? 'Billing Address' : 'Shipping Address'),
            'checkout' => 'yes',
            'class' => 'limit-width limit-width-60',
            'problem-list' => $form_errors,
            'cancel-label' => 'Cancel',
            'submit-label' => 'Continue',
            'fields' => $fields,
            ];
        return array('stat'=>'ok', 'blocks'=>$blocks);
    }

    if( isset($updated) && $updated == 'yes' ) {
        //
        // Reload cart if needed
        //
        if( isset($args['shipping']) && $args['shipping'] == 'yes' ) {
            //
            // Update the taxes/shipping incase something relavent changed
            //
            ciniki_core_loadMethod($ciniki, 'ciniki', 'sapos', 'private', 'invoiceUpdateShippingTaxesTotal');
            $rc = ciniki_sapos_invoiceUpdateShippingTaxesTotal($ciniki, $tnid, $cart['id']);
            if( $rc['stat'] != 'ok' ) {
                return $rc;
            }

            //
            // Update the status
            //
            ciniki_core_loadMethod($ciniki, 'ciniki', 'sapos', 'private', 'invoiceUpdateStatusBalance');
            $rc = ciniki_sapos_invoiceUpdateStatusBalance($ciniki, $tnid, $cart['id']);
            if( $rc['stat'] != 'ok' ) {
                return $rc;
            }
        }

        return array('stat'=>'ok', 'updated'=>'yes', 'cart'=>$cart);
    }

    return array('stat'=>'ok');
}
?>

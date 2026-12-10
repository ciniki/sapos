<?php
//
// Description
// -----------
// Calculate the shipping totals for invoice items this shipping profiles
// 
// Arguments
// ---------
// ciniki: 
// tnid:            The ID of the current tenant.
// 
// Returns
// ---------
// 
function ciniki_sapos_invoiceShippingProfilesCalc(&$ciniki, $tnid, $args) {

    $shipping_amount = 0;

    //
    // Load the shipping rates
    //
    ciniki_core_loadMethod($ciniki, 'ciniki', 'sapos', 'private', 'shippingRatesLoad');
    $rc = ciniki_sapos_shippingRatesLoad($ciniki, $tnid, []);
    if( $rc['stat'] != 'ok' ) {
        return $rc;
    }
    $profiles = $rc['profiles'];

    //
    // Go through the items and attached them to the profiles
    //
    if( isset($args['items']) ) {
        foreach($args['items'] as $item) {
            if( $item['shipping_profile_id'] > 0 && isset($profiles[$item['shipping_profile_id']]) ) {
                if( !isset($profiles[$item['shipping_profile_id']]['items']) ) {
                    $profiles[$item['shipping_profile_id']]['items'] = [];
                    $profiles[$item['shipping_profile_id']]['quantity'] = 0;
                }
                $profiles[$item['shipping_profile_id']]['items'][] = $item;
                $profiles[$item['shipping_profile_id']]['quantity'] += $item['quantity'];
            }
        }
    }

    //
    // Process each profile items
    //
    foreach($profiles as $profile) {
        if( !isset($profile['items']) || !isset($profile['quantity']) || $profile['quantity'] <= 0 || !isset($profile['rates']) ) {
            continue;
        }
        //
        // Check if 1 rate per item
        if( ($profile['flags']&0x01) == 0x01 ) {
            foreach($profile['items'] as $item) {
                $selected_rate = null;
                foreach($profile['rates'] as $rate) {
                    if( (($rate['flags']&0x01) == 0 || $item['quantity'] >= $rate['min_quantity'])
                        && (($rate['flags']&0x02) == 0 || $item['quantity'] <= $rate['max_quantity'])
                        ) {
                        $selected_rate = $rate; 
                    }
                }
                if( isset($selected_rate) ) {
                    if( isset($args['country']) 
                        && (strtoupper($args['country']) == 'CA' || strtoupper($args['country']) == 'CAN' || strtoupper($args['country']) == 'CANADA')
                        ) {
                        $shipping_amount += $item['quantity'] * $selected_rate['shipping_amount_ca'];
                    }
                    elseif( isset($args['country']) 
                        && (strtoupper($args['country']) == 'US' || strtoupper($args['country']) == 'USA' || strtoupper($args['country']) == 'United States')
                        ) {
                        $shipping_amount += $item['quantity'] * $selected_rate['shipping_amount_us'];
                    }
                    else {
                        $shipping_amount += $item['quantity'] * $selected_rate['shipping_amount_intl'];
                    }
                }
            }
        } else {
            $selected_rate = null;
            foreach($profile['rates'] as $rate) {
                if( (($rate['flags']&0x01) == 0 || $profile['quantity'] >= $rate['min_quantity'])
                    && (($rate['flags']&0x02) == 0 || $profile['quantity'] <= $rate['max_quantity'])
                    ) {
                    $selected_rate = $rate; 
                }
            }
            if( isset($selected_rate) ) {
                if( isset($args['country']) 
                    && (strtoupper($args['country']) == 'CA' || strtoupper($args['country']) == 'CAN' || strtoupper($args['country']) == 'CANADA')
                    ) {
                    $shipping_amount += $selected_rate['shipping_amount_ca'];
                }
                elseif( isset($args['country']) 
                    && (strtoupper($args['country']) == 'US' || strtoupper($args['country']) == 'USA' || strtoupper($args['country']) == 'United States')
                    ) {
                    $shipping_amount += $selected_rate['shipping_amount_us'];
                }
                else {
                    $shipping_amount += $selected_rate['shipping_amount_intl'];
                }
            }
        }
    }

    return array('stat'=>'ok', 'shipping_amount'=>$shipping_amount);
}
?>

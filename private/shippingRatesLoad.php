<?php
//
// Description
// -----------
// Return the list of shipping profiles
// 
// Arguments
// ---------
// ciniki: 
// tnid:            The ID of the current tenant.
// 
// Returns
// ---------
// 
function ciniki_sapos_shippingRatesLoad(&$ciniki, $tnid, $args) {

    if( isset($ciniki['cache']['ciniki.sapos']['shipping-profile-rates']) ) {
        error_log('shippingRates - cached');
        return array('stat'=>'ok', 'profiles'=>$ciniki['cache']['ciniki.sapos']['shipping-profiles']);
    }
    
    //
    // Get the list of profiles
    //
    $strsql = "SELECT profiles.id, "
        . "profiles.name, "
        . "profiles.flags, "
        . "rates.id AS rate_id, "
        . "rates.flags AS rate_flags, "
        . "rates.min_quantity, "
        . "rates.max_quantity, "
        . "rates.min_amount, "
        . "rates.max_amount, "
        . "rates.shipping_amount_ca, "
        . "rates.shipping_amount_us, "
        . "rates.shipping_amount_intl "
        . "FROM ciniki_sapos_shipping_profiles AS profiles "
        . "LEFT JOIN ciniki_sapos_shipping_rates AS rates ON ("
            . "profiles.id = rates.profile_id "
            . "AND rates.tnid = '" . ciniki_core_dbQuote($ciniki, $tnid) . "' "
            . ") "
        . "WHERE profiles.tnid = '" . ciniki_core_dbQuote($ciniki, $tnid) . "' "
        . "ORDER BY profiles.id, rates.min_quantity "
        . "";
    ciniki_core_loadMethod($ciniki, 'ciniki', 'core', 'private', 'dbHashQueryIDTree');
    $rc = ciniki_core_dbHashQueryIDTree($ciniki, $strsql, 'ciniki.sapos', array(
        array('container'=>'profiles', 'fname'=>'id', 'fields'=>array('id', 'name', 'flags')),
        array('container'=>'rates', 'fname'=>'rate_id', 
            'fields'=>array('id'=>'rate_id', 'flags'=>'rate_flags', 'min_quantity', 'max_quantity', 'min_amount', 'max_amount', 
                'shipping_amount_ca', 'shipping_amount_us', 'shipping_amount_intl',
                )),
        ));
    if( $rc['stat'] != 'ok' ) {
        return $rc;
    }
    $profiles = isset($rc['profiles']) ? $rc['profiles'] : array();

    $ciniki['cache']['ciniki.sapos']['shipping-profile-rates'] = $profiles;

    return array('stat'=>'ok', 'profiles'=>$profiles);
}
?>

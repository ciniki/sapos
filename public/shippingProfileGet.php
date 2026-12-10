<?php
//
// Description
// ===========
// This method will return all the information about an shipping profile.
//
// Arguments
// ---------
// api_key:
// auth_token:
// tnid:         The ID of the tenant the shipping profile is attached to.
// profile_id:          The ID of the shipping profile to get the details for.
//
// Returns
// -------
//
function ciniki_sapos_shippingProfileGet($ciniki) {
    //
    // Find all the required and optional arguments
    //
    ciniki_core_loadMethod($ciniki, 'ciniki', 'core', 'private', 'prepareArgs');
    $rc = ciniki_core_prepareArgs($ciniki, 'no', array(
        'tnid'=>array('required'=>'yes', 'blank'=>'no', 'name'=>'Tenant'),
        'profile_id'=>array('required'=>'yes', 'blank'=>'no', 'name'=>'Shipping Profile'),
        ));
    if( $rc['stat'] != 'ok' ) {
        return $rc;
    }
    $args = $rc['args'];

    //
    // Make sure this module is activated, and
    // check permission to run this function for this tenant
    //
    ciniki_core_loadMethod($ciniki, 'ciniki', 'sapos', 'private', 'checkAccess');
    $rc = ciniki_sapos_checkAccess($ciniki, $args['tnid'], 'ciniki.sapos.shippingProfileGet');
    if( $rc['stat'] != 'ok' ) {
        return $rc;
    }

    //
    // Load tenant settings
    //
    ciniki_core_loadMethod($ciniki, 'ciniki', 'tenants', 'private', 'intlSettings');
    $rc = ciniki_tenants_intlSettings($ciniki, $args['tnid']);
    if( $rc['stat'] != 'ok' ) {
        return $rc;
    }
    $intl_timezone = $rc['settings']['intl-default-timezone'];
    $intl_currency_fmt = numfmt_create($rc['settings']['intl-default-locale'], NumberFormatter::CURRENCY);
    numfmt_set_attribute($intl_currency_fmt, NumberFormatter::ROUNDING_MODE, NumberFormatter::ROUND_HALFUP);
    $intl_currency = $rc['settings']['intl-default-currency'];

    ciniki_core_loadMethod($ciniki, 'ciniki', 'users', 'private', 'dateFormat');
    $date_format = ciniki_users_dateFormat($ciniki, 'php');

    //
    // Return default for new Shipping Profile
    //
    if( $args['profile_id'] == 0 ) {
        $profile = ['id'=>0,
            'name' => '',
            'flags' => 0,
        ];
    }

    //
    // Get the details for an existing Shipping Profile
    //
    else {
        $strsql = "SELECT ciniki_sapos_shipping_profiles.id, "
            . "ciniki_sapos_shipping_profiles.name, "
            . "ciniki_sapos_shipping_profiles.flags "
            . "FROM ciniki_sapos_shipping_profiles "
            . "WHERE ciniki_sapos_shipping_profiles.tnid = '" . ciniki_core_dbQuote($ciniki, $args['tnid']) . "' "
            . "AND ciniki_sapos_shipping_profiles.id = '" . ciniki_core_dbQuote($ciniki, $args['profile_id']) . "' "
            . "";
        ciniki_core_loadMethod($ciniki, 'ciniki', 'core', 'private', 'dbHashQueryArrayTree');
        $rc = ciniki_core_dbHashQueryArrayTree($ciniki, $strsql, 'ciniki.sapos', array(
            array('container'=>'profiles', 'fname'=>'id', 'fields'=>array('id', 'name', 'flags')),
            ));
        if( $rc['stat'] != 'ok' ) {
            return array('stat'=>'fail', 'err'=>array('code'=>'ciniki.sapos.296', 'msg'=>'Shipping Profile not found', 'err'=>$rc['err']));
        }
        if( !isset($rc['profiles'][0]) ) {
            return array('stat'=>'fail', 'err'=>array('code'=>'ciniki.sapos.297', 'msg'=>'Unable to find Shipping Profile'));
        }
        $profile = $rc['profiles'][0];
    }

    return array('stat'=>'ok', 'profile'=>$profile);
}
?>

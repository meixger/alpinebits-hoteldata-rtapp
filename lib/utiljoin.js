/*

 AlpineBits rate plan test application (rtapp)

 (C) 2018-2026 AlpineBits Alliance

 utiljoin.js - joining rate plans (attributes RatePlanID and RatePlanQualifier, see the section
               "Joining rate plans" of the standard, capability OTA_HotelRatePlanNotif_accept_RatePlanJoin)

 all the rate plans sharing a RatePlanID form a group with exactly one "master" (RatePlanQualifier = true);
 the alternative versions (RatePlanQualifier = false) take from the master:

   - the descriptive content (not relevant for the cost)
   - the static information about rates (except MealsIncluded): the static Rate element
   - the offers: the Offers element
   - the static information about supplements: the Supplement elements with a ChargeTypeCode

 and keep their own booking rules, date dependent rates and date dependent supplements

 */

'use strict';


exports.join_plans = join_plans;


/**
 *  apply rate plan joining to a list of RatePlan elements
 *
 * @param   {[Object]}  plans - the RatePlan elements (xml2js objects)
 *
 * @returns {Object}    { plans: the effective RatePlan elements (same order), joined: RatePlanCode -> master RatePlanCode }
 * @throws  {String}    in case of validation errors
 */
function join_plans(plans) {

    var i;
    var masters = {};
    var joined = {};
    var ret = [];

    // first pass: validate attributes and find the masters

    for (i = 0; i < plans.length; i++) {
        var id = plans[i].$.RatePlanID;
        var q = plans[i].$.RatePlanQualifier;
        if (id === undefined && q === undefined) {
            continue;
        }
        if (id === undefined || id === '' || q === undefined) {
            throw 'invalid RatePlan: attributes RatePlanID and RatePlanQualifier must be given together';
        }
        if (!String(q).match(/^(1|0|true|false)$/)) {
            throw 'invalid RatePlan: invalid RatePlanQualifier attribute';
        }
        if (String(q).match(/^(1|true)$/)) {
            if (masters[id] !== undefined) {
                throw 'invalid RatePlan: more than one master rate plan (RatePlanQualifier = true) for RatePlanID "' + id + '"';
            }
            masters[id] = plans[i];
        }
    }

    // second pass: build the effective alternative versions

    for (i = 0; i < plans.length; i++) {
        var id2 = plans[i].$.RatePlanID;
        if (id2 === undefined || masters[id2] === plans[i]) {
            ret.push(plans[i]);
            continue;
        }
        var master = masters[id2];
        if (master === undefined) {
            throw 'invalid RatePlan: no master rate plan (RatePlanQualifier = true) for RatePlanID "' + id2 + '"';
        }
        ret.push(join_one(master, plans[i]));
        joined[plans[i].$.RatePlanCode] = master.$.RatePlanCode;
    }

    return {plans: ret, joined: joined};

}


/* private functions */


function join_one(master, alt) {

    var eff = {};

    Object.keys(alt).forEach(function (k) {
        eff[k] = alt[k];
    });

    // offers from the master

    eff.Offers = master.Offers;

    // static rate from the master, date dependent rates from the alternative version

    var m_rates = (master.Rates && master.Rates[0].Rate) || [];
    var a_rates = (alt.Rates && alt.Rates[0].Rate) || [];
    if (m_rates.length < 1) {
        throw 'invalid RatePlan: the master rate plan "' + master.$.RatePlanCode + '" has no static Rate';
    }
    eff.Rates = [{Rate: [m_rates[0]].concat(a_rates.slice(1))}];

    // static supplements from the master, date dependent supplements from the alternative version

    var m_supp = (master.Supplements && master.Supplements[0].Supplement) || [];
    var a_supp = (alt.Supplements && alt.Supplements[0].Supplement) || [];
    var supp = m_supp.filter(is_static_supp).concat(a_supp.filter(function (el) {
        return !is_static_supp(el);
    }));
    if (supp.length > 0) {
        eff.Supplements = [{Supplement: supp}];
    } else {
        delete eff.Supplements;
    }

    return eff;

}

function is_static_supp(el) {
    return el.$ !== undefined && el.$.ChargeTypeCode !== undefined;
}

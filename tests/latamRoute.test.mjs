import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyLatamDestination} from '../src/tracking/latamRoute.ts';
test('legacy LATAM link keeps every ad parameter',()=>assert.equal(legacyLatamDestination('/quiz','?lang=es&region=latam&campaign_id=12345&adset_id=23456&ad_id=34567'),'/quiz-latam?lang=es&region=latam&campaign_id=12345&adset_id=23456&ad_id=34567'));
test('Brazil and other routes remain unchanged',()=>{assert.equal(legacyLatamDestination('/quiz','?lang=pt&region=br'),null);assert.equal(legacyLatamDestination('/quiz',''),null);assert.equal(legacyLatamDestination('/quiz-latam','?lang=es&region=latam'),null)});

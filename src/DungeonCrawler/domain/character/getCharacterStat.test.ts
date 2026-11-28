import { BaseStatNames, DamageScaleMethod, EquipmentSlot } from '../types';
import type { Character, Equipment } from '../types';

import { getCharacterStat } from './getCharacterStat';

describe('getCharacterStat', () => {
    const baseCharacter: Character = {
        id: 'char-1',
        name: 'Barry',
        stats: {
            [BaseStatNames.healthPoints]: 100,
            [BaseStatNames.magicPoints]: 50,
            [BaseStatNames.attack]: 20,
            [BaseStatNames.magicAttack]: 15,
            [BaseStatNames.defence]: 10,
            [BaseStatNames.magicDefence]: 10,
            [BaseStatNames.critChance]: 5,
            [BaseStatNames.mind]: 10,
        },
        currentHP: 100,
        currentMP: 50,
        modifiers: [],
        pointModifiers: [],
        abilities: [],
    };

    const mockShield: Equipment = {
        id: 'eq-1',
        characterID: 'char-1',
        name: 'Shield',
        cost: 10,
        slot: EquipmentSlot.armour,
        modifiers: [
            {
                id: 'mod-1',
                stat: BaseStatNames.defence,
                value: 10,
                type: DamageScaleMethod.FLAT,
            },
        ],
    };

    it('returns base stat when no equipment or modifiers exist', () => {
        const defence = getCharacterStat(baseCharacter, [], BaseStatNames.defence);
        expect(defence).toBe(10);
    });

    it('applies equipment modifiers to base stat', () => {
        const defence = getCharacterStat(baseCharacter, [mockShield], BaseStatNames.defence);
        expect(defence).toBe(20);
    });

    it('applies character dynamic modifiers along with equipment', () => {
        const buffedCharacter: Character = {
            ...baseCharacter,
            modifiers: [
                {
                    id: 'buff-1',
                    name: 'Defence Down',
                    duration: 3,
                    stat: BaseStatNames.defence,
                    value: -5,
                    type: DamageScaleMethod.FLAT,
                },
            ],
        };

        const defenceWithDynamic = getCharacterStat(
            buffedCharacter,
            [mockShield],
            BaseStatNames.defence,
        );
        expect(defenceWithDynamic).toBe(15);
    });

    it('ignores dynamic modifiers when ignoreDynamicModifiers is true', () => {
        const buffedCharacter: Character = {
            ...baseCharacter,
            modifiers: [
                {
                    id: 'buff-1',
                    name: 'Defence Down',
                    duration: 3,
                    stat: BaseStatNames.defence,
                    value: -5,
                    type: DamageScaleMethod.FLAT,
                },
            ],
        };

        const baselineDefence = getCharacterStat(
            buffedCharacter,
            [mockShield],
            BaseStatNames.defence,
            true,
        );
        expect(baselineDefence).toBe(20);
    });
});

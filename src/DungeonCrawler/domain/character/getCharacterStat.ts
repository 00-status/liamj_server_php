import type { BaseStatModifier, BaseStatNames, Character, Equipment } from '../types';
import { DamageScaleMethod } from '../types';

export const getCharacterStat = (
    character: Character,
    characterEquippables: Equipment[],
    stat: BaseStatNames,
    ignoreDynamicModifiers: boolean = false,
): number => {
    const equippableModifiers = characterEquippables.reduce<BaseStatModifier[]>(
        (acc, equipment) => {
            acc = [...acc, ...equipment.modifiers];
            return acc;
        },
        [],
    );

    const dynamicModifiers = ignoreDynamicModifiers ? [] : character.modifiers;

    const modifiers: BaseStatModifier[] = [...dynamicModifiers, ...equippableModifiers].filter(
        (modifier) => modifier.stat === stat,
    );

    // Ensure Flat values are applied first
    modifiers.sort((a, b) => {
        if (a.type === b.type) {
            return 0;
        }

        return a.type === DamageScaleMethod.FLAT ? -1 : 1;
    });

    let statAcc = character.stats[stat];
    modifiers.forEach((modifier) => {
        if (modifier.type === DamageScaleMethod.FLAT) {
            statAcc += modifier.value;
        } else {
            statAcc *= modifier.value;
        }
    });

    statAcc = Math.round(statAcc);
    return statAcc;
};

export function calculateModifier(score: number): number {
    return Math.floor((score - 10) / 2);
}

export function formatModifier(mod: number): string {
    return mod >= 0 ? `+${mod}` : `${mod}`;
}

export type Currency = {
    cp: number;
    sp: number;
    ep: number;
    gp: number;
    pp: number;
};

export function convertToCopper(currency: Currency): number {
    return (
        currency.cp +
        currency.sp * 10 +
        currency.ep * 50 + // Electrum is usually 1/2 gold aka 5 sp = 50 cp? Standard is 1 gp = 2 ep. 1 ep = 5 sp = 50 cp.
        currency.gp * 100 +
        currency.pp * 1000
    );
}

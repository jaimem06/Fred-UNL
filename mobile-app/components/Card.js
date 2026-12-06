// Tarjeta simple (reemplaza a Card de react-native-elements, librería abandonada)
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const Card = ({ containerStyle, children }) => (
    <View style={[styles.container, containerStyle]}>{children}</View>
);

const CardTitle = ({ style, children }) => <Text style={[styles.title, style]}>{children}</Text>;

const CardDivider = () => <View style={styles.divider} />;

Card.Title = CardTitle;
Card.Divider = CardDivider;

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#e1e8ee',
        padding: 15,
        margin: 15,
        marginBottom: 0,
        shadowColor: 'rgba(0,0,0,0.2)',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.5,
        shadowRadius: 1,
        elevation: 1,
    },
    title: {
        fontSize: 14,
        color: '#43484d',
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 15,
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: '#e1e8ee',
        marginBottom: 15,
    },
});

export { Card };
export default Card;
